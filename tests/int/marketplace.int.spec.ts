import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { MASK } from '@/domain/masking'
import { checkout } from '@/lib/commerce/checkout'
import { act, actOnOrder, DealError } from '@/lib/commerce/deal-service'
import { leaveReview, makeOffer, openThread, respondToOffer, sendMessage } from '@/lib/marketplace/conversations'
import { moderateListing, saveListing, type ListingInput } from '@/lib/marketplace/listings'
import { decideApplication, MarketplaceError, submitApplication } from '@/lib/marketplace/sellers'
import type { Deal, Order, SellerProfile, Stone, User } from '@/payload-types'

/**
 * Spec 13, test 2 (seller journey): apply → approve → list → approve listing →
 * offer → accept → checkout → payment confirmed → received and inspected at
 * BALTORO → shipped → delivered → accepted → payout recorded.
 * Plus access control between two sellers and two buyers, and message masking.
 * Creates and deletes only its own users, stones and deals.
 */

let payload: Payload
let owner: User
let staff: User
let sellerA: User
let sellerB: User
let buyer: User
let otherBuyer: User
let profileA: SellerProfile
let stone: Stone
let order: Order
let deal: Deal
let threadId: number
const mediaIds: number[] = []
const address = { name: 'Test Buyer', line1: '1 Test Street', city: 'New York', country: 'ZZ', phone: '+10000000000' }
let settingsBefore: { marketplaceCheckout?: boolean | null; minPhotos?: number | null } = {}

const asUser = (user: User) => ({ user: { ...user, collection: 'users' as const }, overrideAccess: false as const })
const reload = async (u: User) => (await payload.findByID({ collection: 'users', id: u.id, depth: 0, overrideAccess: true })) as User

async function makeUser(email: string, roles: User['roles']) {
  await payload.delete({ collection: 'users', where: { email: { equals: email } }, overrideAccess: true })
  return payload.create({
    collection: 'users',
    overrideAccess: true,
    disableVerificationEmail: true,
    data: { email, password: 'test-password-12345', name: `Test ${email.split('@')[0]}`, roles, accountStatus: 'active', _verified: true, isSample: true },
  }) as Promise<User>
}

let photoCount = 0
async function photo(user: User, phash: string) {
  const n = ++photoCount
  const m = await payload.create({
    collection: 'media',
    overrideAccess: true,
    data: { filename: `test-mkt-${user.id}-${Date.now()}-${n}.jpg`, mimeType: 'image/jpeg', uploadedBy: user.id, phash },
  })
  mediaIds.push(m.id)
  return m.id
}

const png = () => sharp({ create: { width: 40, height: 40, channels: 3, background: '#7FCFD6' } }).png().toBuffer()
const file = async (name: string) => {
  const data = await png()
  return { data, mimetype: 'image/png', name, size: data.length }
}

beforeAll(async () => {
  payload = await getPayload({ config })
  const s = await payload.findGlobal({ slug: 'marketplace-settings', depth: 0, overrideAccess: true })
  settingsBefore = { marketplaceCheckout: s.marketplaceCheckout, minPhotos: s.minPhotos }
  await payload.updateGlobal({ slug: 'marketplace-settings', data: { marketplaceCheckout: true, minPhotos: 3 }, overrideAccess: true, context: { disableRevalidate: true } })

  owner = await makeUser('test-mkt-owner@baltoro.test', ['owner'])
  staff = await makeUser('test-mkt-staff@baltoro.test', ['staff'])
  sellerA = await makeUser('test-mkt-seller-a@baltoro.test', ['buyer'])
  sellerB = await makeUser('test-mkt-seller-b@baltoro.test', ['buyer'])
  buyer = await makeUser('test-mkt-buyer@baltoro.test', ['buyer'])
  otherBuyer = await makeUser('test-mkt-buyer2@baltoro.test', ['buyer'])
})

afterAll(async () => {
  const users = [owner, staff, sellerA, sellerB, buyer, otherBuyer].filter(Boolean)
  const ids = users.map((u) => u.id)
  const del = (collection: Parameters<Payload['delete']>[0]['collection'], where: object) =>
    payload.delete({ collection, where: where as never, overrideAccess: true }).catch(() => null)
  await del('payouts', { sellerUser: { in: ids } })
  await del('reviews', { author: { in: ids } })
  const threads = await payload.find({ collection: 'threads', where: { buyer: { in: ids } }, depth: 0, limit: 100, overrideAccess: true })
  for (const t of threads.docs) await del('messages', { thread: { equals: t.id } })
  await del('threads', { buyer: { in: ids } })
  await del('offers', { buyer: { in: ids } })
  const orders = await payload.find({ collection: 'orders', where: { buyer: { in: ids } }, depth: 0, limit: 100, overrideAccess: true })
  for (const o of orders.docs) {
    await del('deals', { order: { equals: o.id } })
    await del('payment-proofs', { order: { equals: o.id } })
    await payload.delete({ collection: 'orders', id: o.id, overrideAccess: true })
  }
  await del('stones', { sellerUser: { in: ids } })
  await del('seller-applications', { user: { in: ids } })
  await del('seller-profiles', { user: { in: ids } })
  await del('id-documents', { uploadedBy: { in: ids } })
  await del('payout-methods', { user: { in: ids } })
  await del('reports', { reporter: { in: ids } })
  for (const id of mediaIds) await payload.delete({ collection: 'media', id, overrideAccess: true }).catch(() => null)
  await del('notifications', { user: { in: ids } })
  for (const id of ids) await payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => null)
  await payload.updateGlobal({ slug: 'marketplace-settings', data: settingsBefore, overrideAccess: true, context: { disableRevalidate: true } })
})

const listing = async (user: User, phashes: string[], extra: Partial<ListingInput> = {}): Promise<ListingInput> => {
  const ref = await payload.find({ collection: 'stones', where: { sku: { like: 'BAL-AQ' } }, limit: 1, depth: 0, overrideAccess: true })
  const base = ref.docs[0]
  const rel = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number }).id : (v as number))
  return {
    images: await Promise.all(phashes.map((h) => photo(user, h))),
    videos: [],
    has360: false,
    gemType: rel(base.gemType),
    form: 'faceted',
    carats: 4.2,
    dimensions: { length: 11.2, width: 9.1 },
    nature: 'natural',
    treatment: rel(base.treatment),
    currency: 'USD',
    pricingUnit: 'stone',
    price: '1,000',
    priceOnRequest: false,
    acceptOffers: true,
    minimumOffer: '700',
    shortDescription: 'Call me on +92 300 1234567',
    ...extra,
  }
}

describe('becoming a seller', () => {
  it('a buyer applies with private documents and payout details', async () => {
    for (const [user, shop] of [
      [sellerA, 'Test Karakoram Gems'],
      [sellerB, 'Test Indus Stones'],
    ] as const) {
      await submitApplication(payload, {
        user,
        data: { shopName: shop, about: 'We mine and cut aquamarine in Shigar valley, for three generations.', city: 'Skardu', country: 'PK', phone: '+923000000000', sellerType: 'miner', specialties: [] },
        idDocument: await file('id.png'),
        selfie: await file('selfie.png'),
        payoutMethod: { type: 'jazzcash', accountName: user.name, details: '03001234567' },
      })
    }
    await expect(
      submitApplication(payload, {
        user: sellerA,
        data: { shopName: 'Again', about: 'x'.repeat(40), city: 'Skardu', country: 'PK', phone: '1', sellerType: 'miner', specialties: [] },
        idDocument: await file('id.png'),
        selfie: await file('selfie.png'),
        payoutMethod: { type: 'jazzcash', accountName: 'x', details: '03001234567' },
      }),
    ).rejects.toThrow(MarketplaceError)
  })

  it('ID documents and payout details are private to the applicant and the Owner (not Staff, not others)', async () => {
    const docs = await payload.find({ collection: 'id-documents', where: { uploadedBy: { equals: sellerA.id } }, overrideAccess: true })
    expect(docs.docs.length).toBe(2)
    expect((await payload.find({ collection: 'id-documents', ...asUser(staff) })).docs.map((d) => d.id)).not.toContain(docs.docs[0].id)
    expect((await payload.find({ collection: 'id-documents', ...asUser(sellerB) })).docs.map((d) => d.id)).not.toContain(docs.docs[0].id)
    expect((await payload.find({ collection: 'payout-methods', ...asUser(sellerB) })).docs.every((p) => (typeof p.user === 'object' ? p.user?.id : p.user) === sellerB.id)).toBe(true)
    expect((await payload.find({ collection: 'payout-methods', ...asUser(staff) })).docs.length).toBe(0)
    const app = (await payload.find({ collection: 'seller-applications', where: { user: { equals: sellerA.id } }, ...asUser(staff) })).docs[0]
    expect(app.documents).toBeUndefined()
    expect(app.payoutMethod).toBeUndefined()
  })

  it('only the Owner approves; approval opens a New-level verified shop', async () => {
    const apps = await payload.find({ collection: 'seller-applications', where: { user: { in: [sellerA.id, sellerB.id] } }, overrideAccess: true })
    await expect(decideApplication(payload, { applicationId: apps.docs[0].id, decision: 'approve', owner: staff })).rejects.toThrow(MarketplaceError)
    for (const a of apps.docs) await decideApplication(payload, { applicationId: a.id, decision: 'approve', owner })
    sellerA = await reload(sellerA)
    sellerB = await reload(sellerB)
    expect(sellerA.roles).toContain('seller')
    profileA = (await payload.findByID({ collection: 'seller-profiles', id: sellerA.sellerProfile as number, depth: 0, overrideAccess: true })) as SellerProfile
    expect(profileA.level).toBe('new')
    expect(profileA.verified).toBe(true)
  })

  it('a seller cannot edit their shop level or name through the API', async () => {
    await expect(
      payload.update({ collection: 'seller-profiles', id: profileA.id, data: { shopName: 'Hacked', level: 'trusted' }, ...asUser(sellerA) }),
    ).rejects.toThrow()
  })
})

describe('listing and moderation', () => {
  it('a New seller’s listing waits for review, with private minimum offer', async () => {
    await expect(saveListing(payload, { user: sellerA, input: await listing(sellerA, ['aaaa0000aaaa0000']), submit: true })).rejects.toThrow('at least 3 photos')
    stone = await saveListing(payload, { user: sellerA, input: await listing(sellerA, ['1111aaaa2222bbbb', '1111aaaa2222bbbc', '1111aaaa2222bbbd']), submit: true })
    expect(stone.status).toBe('pending')
    expect(stone.price).toBe(100000)
  })

  it('photos of someone else cannot be used, and copied photos are flagged', async () => {
    const theirs = await photo(sellerA, 'ffff0000ffff0000')
    await expect(saveListing(payload, { user: sellerB, input: { ...(await listing(sellerB, ['0'.repeat(16), '1'.repeat(16)])), images: [theirs] }, submit: false })).rejects.toThrow('not yours')
    // Seller B uploads a near-copy of A's first photo
    const copy = await saveListing(payload, { user: sellerB, input: await listing(sellerB, ['1111aaaa2222bbbb', 'abababababababab', 'cdcdcdcdcdcdcdcd']), submit: true })
    const flags = (await payload.findByID({ collection: 'stones', id: copy.id, depth: 0, overrideAccess: true })).fraudFlags ?? []
    expect(flags.map((f) => f.code)).toContain('duplicate_photo')
    // The seller never sees the automatic flags on their own listing
    const asOwner = await payload.findByID({ collection: 'stones', id: copy.id, depth: 0, ...asUser(sellerB) })
    expect(asOwner.fraudFlags ?? []).toEqual([])
  })

  it('staff approve it; the public sees it without private fields', async () => {
    await moderateListing(payload, { stoneId: stone.id, decision: 'approve', staff })
    const pub = await payload.findByID({ collection: 'stones', id: stone.id, overrideAccess: false, depth: 0 })
    expect(pub.status).toBe('live')
    expect(pub.minimumOffer).toBeUndefined()
    expect(pub.moderation).toBeUndefined()
    expect(pub.fraudFlags ?? []).toEqual([])
    await expect(moderateListing(payload, { stoneId: stone.id, decision: 'approve', staff })).rejects.toThrow(MarketplaceError)
  })
})

describe('messages and offers', () => {
  it('contact details are masked before payment, and the other buyer cannot read the thread', async () => {
    const thread = await openThread(payload, { buyer, stoneSku: stone.sku! })
    threadId = thread.id
    const r = await sendMessage(payload, { user: sellerA, threadId, body: 'WhatsApp me 0300-1234567 or seller@example.com' })
    expect(r.masked).toBe(true)
    const asBuyer = await payload.find({ collection: 'messages', where: { thread: { equals: threadId } }, ...asUser(buyer) })
    expect(asBuyer.docs[0].body).toContain(MASK)
    expect(asBuyer.docs[0].body).not.toMatch(/1234567|example\.com/)
    expect(asBuyer.docs[0].originalBody).toBeUndefined()
    expect((await payload.find({ collection: 'messages', where: { thread: { equals: threadId } }, ...asUser(otherBuyer) })).docs.length).toBe(0)
    expect((await payload.find({ collection: 'threads', ...asUser(sellerB) })).docs.map((t) => t.id)).not.toContain(threadId)
    await expect(sendMessage(payload, { user: otherBuyer, threadId, body: 'hi' })).rejects.toThrow(MarketplaceError)
  })

  it('an offer below the private minimum is declined without revealing it; a fair one is accepted', async () => {
    const low = await makeOffer(payload, { buyer, stoneSku: stone.sku!, amount: '500' })
    expect(low.status).toBe('declined')
    const fair = await makeOffer(payload, { buyer, stoneSku: stone.sku!, amount: '850' })
    expect(fair.status).toBe('pending')
    await expect(respondToOffer(payload, { user: sellerB, offerId: fair.id, action: 'accept' })).rejects.toThrow(MarketplaceError)
    expect((await payload.find({ collection: 'offers', ...asUser(sellerB) })).docs.map((o) => o.id)).not.toContain(fair.id)
    await respondToOffer(payload, { user: sellerA, offerId: fair.id, action: 'accept' })
  })
})

describe('Secure Deal through BALTORO (Route A)', () => {
  it('checkout uses the accepted offer price and computes commission on the server', async () => {
    ;[order] = await checkout(payload, { user: buyer, stoneIds: [stone.id], address })
    expect(order.subtotal).toBe(85000)
    deal = (await payload.find({ collection: 'deals', where: { order: { equals: order.id } }, overrideAccess: true })).docs[0] as Deal
    expect(deal.route).toBe('A')
    expect(deal.commission).toBeGreaterThan(0)
    expect(deal.payoutDue).toBe(85000 - deal.commission!)
    const offer = await payload.find({ collection: 'offers', where: { and: [{ buyer: { equals: buyer.id } }, { status: { equals: 'purchased' } }] }, overrideAccess: true })
    expect(offer.docs.length).toBe(1)
  })

  it('seller B and the other buyer cannot see this deal; seller A cannot see the buyer’s address on Route A', async () => {
    expect((await payload.find({ collection: 'deals', ...asUser(sellerB) })).docs.map((d) => d.id)).not.toContain(deal.id)
    expect((await payload.find({ collection: 'deals', ...asUser(otherBuyer) })).docs.map((d) => d.id)).not.toContain(deal.id)
    const mine = await payload.findByID({ collection: 'deals', id: deal.id, ...asUser(sellerA) })
    expect(mine.shippingAddress).toBeUndefined()
  })

  it('payment confirmed → seller ships to BALTORO → received, inspected, shipped, delivered, accepted', async () => {
    if (order.status === 'awaiting_quote') await actOnOrder(payload, { orderId: order.id, action: 'set_shipping_quote', who: owner, input: { shippingFee: 4500 } })
    await actOnOrder(payload, { orderId: order.id, action: 'confirm_payment', who: owner })
    const get = async () => (await payload.findByID({ collection: 'deals', id: deal.id, depth: 0, overrideAccess: true })) as Deal
    expect((await get()).status).toBe('awaiting_shipment')
    // Masking lifts once paid
    const r = await sendMessage(payload, { user: sellerA, threadId, body: 'My number is 0300-1234567' })
    expect(r.masked).toBe(false)

    await expect(act(payload, { dealId: deal.id, action: 'ship_to_baltoro', who: sellerB, input: { tracking: { carrier: 'TCS', number: '1' } } })).rejects.toThrow(DealError)
    await expect(act(payload, { dealId: deal.id, action: 'ship_to_buyer', who: sellerA, input: { tracking: { carrier: 'TCS', number: '1' } } })).rejects.toThrow(DealError)
    await act(payload, { dealId: deal.id, action: 'ship_to_baltoro', who: sellerA, input: { tracking: { carrier: 'TCS', number: 'TCS-1' } } })
    await expect(act(payload, { dealId: deal.id, action: 'receive_at_baltoro', who: sellerA })).rejects.toThrow(DealError)
    await act(payload, { dealId: deal.id, action: 'receive_at_baltoro', who: staff })
    await act(payload, { dealId: deal.id, action: 'pass_inspection', who: staff })
    await act(payload, { dealId: deal.id, action: 'ship_to_buyer', who: staff, input: { tracking: { carrier: 'DHL', number: 'DHL-1' } } })
    await act(payload, { dealId: deal.id, action: 'mark_delivered', who: staff })
    await act(payload, { dealId: deal.id, action: 'accept', who: buyer })
    expect((await get()).status).toBe('payout_due')
  }, 600_000) // many steps, each with emails and audit writes on a remote database

  it('only the Owner records the payout, with a reference; the seller sees it, seller B does not', async () => {
    await expect(act(payload, { dealId: deal.id, action: 'release_payout', who: staff, input: { reference: 'X' } })).rejects.toThrow(DealError)
    await expect(act(payload, { dealId: deal.id, action: 'release_payout', who: owner })).rejects.toThrow(DealError)
    await act(payload, { dealId: deal.id, action: 'release_payout', who: owner, input: { reference: 'JC-778899' } })
    const mine = await payload.find({ collection: 'payouts', ...asUser(sellerA) })
    expect(mine.docs.length).toBe(1)
    expect(mine.docs[0].amount).toBe(deal.payoutDue)
    expect(mine.docs[0].reference).toBe('JC-778899')
    expect((await payload.find({ collection: 'payouts', ...asUser(sellerB) })).docs.length).toBe(0)
    expect((await payload.find({ collection: 'payouts', ...asUser(staff) })).docs.length).toBe(0)
  })

  it('the buyer reviews the seller once; the shop rating updates', async () => {
    await leaveReview(payload, { user: buyer, dealId: deal.id, rating: 5, accuracy: 5, communication: 4, shipping: 5, comment: 'As described.' })
    await expect(leaveReview(payload, { user: buyer, dealId: deal.id, rating: 1 })).rejects.toThrow(MarketplaceError)
    await expect(leaveReview(payload, { user: otherBuyer, dealId: deal.id, rating: 1 })).rejects.toThrow(MarketplaceError)
    const p = await payload.findByID({ collection: 'seller-profiles', id: profileA.id, depth: 0, overrideAccess: true })
    expect(p.stats?.ratingAverage).toBe(5)
    expect(p.stats?.completedSales).toBe(1)
  })
})
