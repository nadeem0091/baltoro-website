import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { checkout } from '@/lib/commerce/checkout'
import { cleanupTestAccounts } from './cleanup'
import { DealError } from '@/lib/commerce/deal-service'
import { parseFilters } from '@/lib/catalog/filters'
import { MarketplaceError } from '@/lib/marketplace/sellers'
import { decideTradeApplication, submitTradeApplication } from '@/lib/trade/applications'
import { tradeCatalog, tradeContext } from '@/lib/trade/catalog'
import { answerQuote, requestQuote } from '@/lib/trade/quotes'
import type { QuoteRequest, SellerProfile, Stone, TradeTier, User } from '@/payload-types'

/**
 * Spec 13: trade apply → approve → see trade prices, plus the rules that
 * keep trade prices and trade-only stones private. Creates and deletes only
 * its own users, tiers, shop and stones.
 */

let payload: Payload
let owner: User
let trader: User
let buyer: User
let sellerUser: User
let shop: SellerProfile
let houseId: number
let tierA: TradeTier
let tierB: TradeTier
const stones: Record<'house' | 'seller' | 'tradeOnly', Stone> = {} as never
let checkoutBefore: boolean | null | undefined
const TRADE_LEFTOVERS = { tierSlugs: ['test-tier-a', 'test-tier-b'], stoneTitlePrefix: 'Test Trade ' }
const address = { name: 'Test Trader', line1: '1 Test Street', city: 'New York', country: 'ZZ', phone: '+10000000000' }
const asUser = (u: User) => ({ user: { ...u, collection: 'users' as const }, overrideAccess: false as const })
const reload = async (u: User) => (await payload.findByID({ collection: 'users', id: u.id, depth: 0, overrideAccess: true })) as User

async function makeUser(email: string, roles: User['roles']) {
  await payload.delete({ collection: 'users', where: { email: { equals: email } }, overrideAccess: true })
  return payload.create({
    collection: 'users',
    overrideAccess: true,
    disableVerificationEmail: true,
    data: { email, password: 'test-password-12345', name: `Test ${email.split('@')[0]}`, roles, accountStatus: 'active', _verified: true, isSample: !roles?.includes('owner') },
  }) as Promise<User>
}

async function makeStone(title: string, seller: number, trade: Stone['trade']) {
  const ref = (await payload.find({ collection: 'stones', where: { sku: { like: 'BAL-AQ' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  return payload.create({
    collection: 'stones',
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: { title, status: 'live', seller, gemType: ref.gemType, form: 'faceted', nature: 'natural', treatment: ref.treatment, currency: 'USD', pricingUnit: 'stone', price: 100000, carats: 3, trade, isSample: true },
  }) as Promise<Stone>
}

beforeAll(async () => {
  payload = await getPayload({ config })
  // Clear anything an interrupted earlier run left behind
  await cleanupTestAccounts(payload, 'test-trade-', TRADE_LEFTOVERS)
  checkoutBefore = (await payload.findGlobal({ slug: 'marketplace-settings', depth: 0, overrideAccess: true })).marketplaceCheckout
  await payload.updateGlobal({ slug: 'marketplace-settings', data: { marketplaceCheckout: true }, overrideAccess: true, context: { disableRevalidate: true } })
  owner = await makeUser('test-trade-owner@baltoro.test', ['owner'])
  trader = await makeUser('test-trade-buyer@baltoro.test', ['buyer'])
  buyer = await makeUser('test-trade-plain@baltoro.test', ['buyer'])
  sellerUser = await makeUser('test-trade-seller@baltoro.test', ['buyer', 'seller'])
  for (const slug of ['test-tier-a', 'test-tier-b']) await payload.delete({ collection: 'trade-tiers', where: { slug: { equals: slug } }, overrideAccess: true })
  tierA = (await payload.create({ collection: 'trade-tiers', overrideAccess: true, context: { disableRevalidate: true }, data: { name: 'Test Tier A', slug: 'test-tier-a', rank: 101, houseDiscountPercent: 10 } })) as TradeTier
  tierB = (await payload.create({ collection: 'trade-tiers', overrideAccess: true, context: { disableRevalidate: true }, data: { name: 'Test Tier B', slug: 'test-tier-b', rank: 102 } })) as TradeTier
  shop = (await payload.create({
    collection: 'seller-profiles',
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: { shopName: 'Test Trade Shop', slug: `test-trade-shop-${Date.now()}`, user: sellerUser.id, status: 'active', level: 'trusted', verified: true, isSample: true },
  })) as SellerProfile
  sellerUser = (await payload.update({ collection: 'users', id: sellerUser.id, overrideAccess: true, data: { sellerProfile: shop.id } })) as User
  houseId = (await payload.find({ collection: 'seller-profiles', where: { isHouse: { equals: true } }, limit: 1, depth: 0, overrideAccess: true })).docs[0].id
  stones.house = await makeStone('Test Trade House Stone', houseId, {})
  stones.seller = await makeStone('Test Trade Seller Stone', shop.id, { prices: [{ tier: tierA.id, price: 80000 }, { tier: tierB.id, price: 70000 }], moq: 2 })
  stones.tradeOnly = await makeStone('Test Trade Only Stone', shop.id, { tradeOnly: true, prices: [{ tier: tierA.id, price: 60000 }] })
})

afterAll(async () => {
  await cleanupTestAccounts(payload, 'test-trade-', TRADE_LEFTOVERS)
  await payload.updateGlobal({ slug: 'marketplace-settings', data: { marketplaceCheckout: checkoutBefore }, overrideAccess: true, context: { disableRevalidate: true } })
})

const visible = async (who: User | null, id: number) =>
  (await payload.find({ collection: 'stones', where: { id: { equals: id } }, overrideAccess: false, ...(who ? { user: { ...who, collection: 'users' as const } } : {}) })).docs.length

describe('before approval', () => {
  it('trade-only stones are invisible to visitors and ordinary buyers', async () => {
    expect(await visible(null, stones.tradeOnly.id)).toBe(0)
    expect(await visible(buyer, stones.tradeOnly.id)).toBe(0)
    expect(await visible(null, stones.seller.id)).toBe(1)
  })

  it('nobody but the seller and staff can read trade prices through the API', async () => {
    for (const who of [null, buyer]) {
      const s = await payload.findByID({ collection: 'stones', id: stones.seller.id, overrideAccess: false, ...(who ? { user: { ...who, collection: 'users' as const } } : {}) })
      expect(s.trade).toBeUndefined()
    }
    const own = await payload.findByID({ collection: 'stones', id: stones.seller.id, ...asUser(sellerUser) })
    expect(own.trade?.prices?.length).toBe(2)
  })

  it('an ordinary buyer has no trade catalog, cannot buy a trade-only stone, and cannot ask for quotes', async () => {
    expect(await tradeContext(payload, buyer)).toBeNull()
    await expect(checkout(payload, { user: buyer, stoneIds: [stones.tradeOnly.id], address })).rejects.toThrow(DealError)
    await expect(requestQuote(payload, { user: buyer, items: [{ stoneId: stones.seller.id }] })).rejects.toThrow(MarketplaceError)
  })
})

describe('apply and approve', () => {
  it('a buyer applies; only the Owner approves, with a tier', async () => {
    const app = await submitTradeApplication(payload, {
      user: trader,
      data: { businessName: 'Test Jewelers LLC', businessType: 'jeweler', country: 'US', website: 'https://example.com', gems: [] },
    })
    await expect(decideTradeApplication(payload, { applicationId: app.id, decision: 'approve', owner: buyer, tierId: tierA.id })).rejects.toThrow(MarketplaceError)
    await expect(decideTradeApplication(payload, { applicationId: app.id, decision: 'approve', owner })).rejects.toThrow('tier')
    await decideTradeApplication(payload, { applicationId: app.id, decision: 'approve', owner, tierId: tierA.id })
    trader = await reload(trader)
    expect(trader.roles).toContain('trade')
    // A user cannot raise their own tier
    await expect(payload.update({ collection: 'users', id: trader.id, data: { tradeTier: tierB.id }, ...asUser(trader) })).resolves.toBeTruthy()
    expect(((await reload(trader)).tradeTier as number) ?? null).toBe(tierA.id)
  })
})

describe('after approval', () => {
  it('the trade buyer sees trade-only stones and only their own tier price (raw tier prices stay private)', async () => {
    expect(await visible(trader, stones.tradeOnly.id)).toBe(1)
    const raw = await payload.findByID({ collection: 'stones', id: stones.seller.id, ...asUser(trader) })
    expect(raw.trade).toBeUndefined()
    const ctx = (await tradeContext(payload, trader))!
    expect(ctx.tier.id).toBe(tierA.id)
    const { rows } = await tradeCatalog(payload, trader, ctx, { ...parseFilters({}), q: 'Test Trade' })
    const row = (id: number) => rows.find((r) => r.id === id)
    expect(row(stones.seller.id)?.trade?.minor).toBe(80000)
    expect(row(stones.seller.id)?.moq).toBe(2)
    expect(row(stones.tradeOnly.id)?.tradeOnly).toBe(true)
    expect(row(stones.house.id)?.trade?.minor).toBe(90000) // house discount of the tier
    // Tier B's price (700.00) appears nowhere in what this buyer gets
    expect(JSON.stringify(rows)).not.toContain('70000')
  })

  it('checkout charges the trade price to the trade buyer and the listed price to everyone else', async () => {
    const [order] = await checkout(payload, { user: trader, stoneIds: [stones.seller.id], address })
    expect(order.subtotal).toBe(80000)
    // Free the stone again for the next test
    await payload.update({ collection: 'stones', id: stones.seller.id, data: { status: 'live' }, overrideAccess: true, context: { disableRevalidate: true } })
    const [retail] = await checkout(payload, { user: buyer, stoneIds: [stones.seller.id], address })
    expect(retail.subtotal).toBe(100000)
    await payload.update({ collection: 'stones', id: stones.seller.id, data: { status: 'live' }, overrideAccess: true, context: { disableRevalidate: true } })
  })

  it('a quote basket splits per seller; each side sees only its own; the quoted price is charged at checkout', async () => {
    const quotes = await requestQuote(payload, {
      user: trader,
      items: [{ stoneId: stones.tradeOnly.id, request: '2 matching pieces' }, { stoneId: stones.house.id }],
      note: 'Shipping to New York',
    })
    expect(quotes.length).toBe(2)
    const sellerQuote = quotes.find((q) => !q.isHouse) as QuoteRequest
    const seenBySeller = await payload.find({ collection: 'quote-requests', ...asUser(sellerUser) })
    expect(seenBySeller.docs.map((q) => q.id)).toEqual([sellerQuote.id])
    expect((await payload.find({ collection: 'quote-requests', ...asUser(buyer) })).docs.length).toBe(0)
    await expect(answerQuote(payload, { user: buyer, quoteId: sellerQuote.id, prices: { '0': '500' } })).rejects.toThrow(MarketplaceError)
    await answerQuote(payload, { user: sellerUser, quoteId: sellerQuote.id, prices: { '0': '550' }, reply: 'Best I can do.' })
    const [order] = await checkout(payload, { user: trader, stoneIds: [stones.tradeOnly.id], address })
    expect(order.subtotal).toBe(55000)
  })
})
