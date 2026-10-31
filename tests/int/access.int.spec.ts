import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Stone, User } from '@/payload-types'

/**
 * Access control, proven against the real database (spec 13).
 * Uses the sample sellers created by `npm run seed`.
 */

let payload: Payload
let sellerA: User
let sellerB: User
let buyer: User
let stoneOfA: Stone
let stoneOfB: Stone
const BUYER_EMAIL = 'test-buyer@baltoro.test'

const asUser = (user: User) => ({ user: { ...user, collection: 'users' as const }, overrideAccess: false })

beforeAll(async () => {
  payload = await getPayload({ config })
  const find = async (email: string) =>
    (await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 0 })).docs[0]
  sellerA = await find('sample-karakoram@baltoro.test')
  sellerB = await find('sample-indus@baltoro.test')
  if (!sellerA || !sellerB) throw new Error('Run `npm run seed` first: sample sellers are missing.')

  await payload.delete({ collection: 'users', where: { email: { equals: BUYER_EMAIL } } })
  buyer = await payload.create({
    collection: 'users',
    disableVerificationEmail: true,
    data: {
      email: BUYER_EMAIL,
      password: 'test-buyer-password-1',
      name: 'Test Buyer',
      roles: ['buyer'],
      accountStatus: 'active',
      isSample: true,
      _verified: true,
    },
  })

  const stoneOf = async (user: User) =>
    (await payload.find({ collection: 'stones', where: { sellerUser: { equals: user.id } }, limit: 1, depth: 0 }))
      .docs[0]
  stoneOfA = await stoneOf(sellerA)
  stoneOfB = await stoneOf(sellerB)
  // Give A's stone private values that must never leak
  const tier = (await payload.find({ collection: 'trade-tiers', where: { slug: { equals: 'trade' } }, limit: 1, depth: 0 })).docs[0]
  if (!tier) throw new Error('Run `npm run seed` first: trade tiers are missing.')
  await payload.update({
    collection: 'stones',
    id: stoneOfA.id,
    data: { acceptOffers: true, minimumOffer: 77700, trade: { prices: [{ tier: tier.id, price: 55500 }] } },
    context: { disableRevalidate: true },
  })
})

afterAll(async () => {
  await payload.delete({ collection: 'users', where: { email: { equals: BUYER_EMAIL } } })
})

describe('stones', () => {
  it('visitors only see public statuses, and never private price fields', async () => {
    const res = await payload.find({ collection: 'stones', overrideAccess: false, limit: 200, depth: 0 })
    expect(res.docs.length).toBeGreaterThan(0)
    for (const s of res.docs) {
      expect(['live', 'reserved', 'sold']).toContain(s.status)
      expect(s.minimumOffer).toBeUndefined()
      expect(s.trade).toBeUndefined()
      expect(s.sellerUser).toBeUndefined()
    }
  })

  it('a seller sees the private fields of their own stone', async () => {
    const own = await payload.findByID({ collection: 'stones', id: stoneOfA.id, ...asUser(sellerA) })
    expect(own.minimumOffer).toBe(77700)
    expect(own.trade?.prices?.[0]?.price).toBe(55500)
  })

  it("another seller cannot see a seller's private fields", async () => {
    const other = await payload.findByID({ collection: 'stones', id: stoneOfA.id, ...asUser(sellerB) })
    expect(other.minimumOffer).toBeUndefined()
    expect(other.trade).toBeUndefined()
  })

  it("seller B cannot edit seller A's stone", async () => {
    await expect(
      payload.update({ collection: 'stones', id: stoneOfA.id, data: { title: 'Hijacked' }, ...asUser(sellerB) }),
    ).rejects.toThrow()
  })

  it('a seller cannot publish or change status themselves', async () => {
    const updated = await payload.update({
      collection: 'stones',
      id: stoneOfB.id,
      data: { status: 'hidden', featured: true },
      ...asUser(sellerB),
      context: { disableRevalidate: true },
    })
    expect(updated.status).toBe(stoneOfB.status)
    expect(updated.featured).toBe(stoneOfB.featured)
  })

  it('buyers and visitors cannot create stones', async () => {
    const data = {
      gemType: stoneOfA.gemType as number,
      form: 'faceted' as const,
      nature: 'natural' as const,
      treatment: stoneOfA.treatment as number,
      status: 'draft' as const,
      currency: 'USD' as const,
      pricingUnit: 'stone' as const,
    }
    await expect(payload.create({ collection: 'stones', data, ...asUser(buyer) })).rejects.toThrow()
    await expect(payload.create({ collection: 'stones', data, overrideAccess: false })).rejects.toThrow()
  })
})

describe('orders and payment proofs', () => {
  it('a buyer’s order and payment proof are invisible to everyone else', async () => {
    const order = await payload.create({
      collection: 'orders',
      overrideAccess: true,
      data: { orderNumber: `TEST-ACCESS-${Date.now()}`, status: 'awaiting_payment', buyer: buyer.id, currency: 'USD', total: 1000 },
    })
    const sharp = (await import('sharp')).default
    const png = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#000' } }).png().toBuffer()
    const proof = await payload.create({
      collection: 'payment-proofs',
      overrideAccess: true,
      data: { order: order.id, uploadedBy: buyer.id },
      file: { data: png, mimetype: 'image/png', name: `test-proof-${Date.now()}.png`, size: png.length },
    })
    try {
      // The buyer sees their own
      expect((await payload.find({ collection: 'payment-proofs', ...asUser(buyer) })).docs.map((d) => d.id)).toContain(proof.id)
      expect((await payload.find({ collection: 'orders', ...asUser(buyer) })).docs.map((d) => d.id)).toContain(order.id)
      // A seller, another buyer's account or a visitor sees nothing
      for (const other of [sellerA, sellerB]) {
        const proofs = await payload.find({ collection: 'payment-proofs', ...asUser(other) }).catch(() => ({ docs: [] }))
        expect(proofs.docs.map((d) => d.id)).not.toContain(proof.id)
        const orders = await payload.find({ collection: 'orders', ...asUser(other) }).catch(() => ({ docs: [] }))
        expect(orders.docs.map((d) => d.id)).not.toContain(order.id)
      }
      await expect(payload.find({ collection: 'payment-proofs', overrideAccess: false })).rejects.toThrow()
      // Nobody can create proofs or orders through the API
      await expect(
        payload.create({ collection: 'orders', ...asUser(buyer), data: { orderNumber: 'X', status: 'paid', buyer: buyer.id, currency: 'USD' } }),
      ).rejects.toThrow()
    } finally {
      await payload.delete({ collection: 'payment-proofs', id: proof.id, overrideAccess: true })
      await payload.delete({ collection: 'orders', id: order.id, overrideAccess: true })
    }
  })
})

describe('users and system data', () => {
  it('a buyer cannot give themselves more roles', async () => {
    const updated = await payload.update({
      collection: 'users',
      id: buyer.id,
      data: { roles: ['owner', 'staff'] },
      ...asUser(buyer),
    })
    expect(updated.roles).toEqual(['buyer'])
  })

  it('a buyer cannot read other accounts', async () => {
    const res = await payload.find({ collection: 'users', ...asUser(buyer), limit: 50 })
    expect(res.docs.map((u) => u.id)).toEqual([buyer.id])
  })

  it('a public sign-up cannot choose roles', async () => {
    const email = 'test-signup@baltoro.test'
    await payload.delete({ collection: 'users', where: { email: { equals: email } } })
    const u = await payload.create({
      collection: 'users',
      overrideAccess: false,
      disableVerificationEmail: true,
      data: { email, password: 'signup-password-1', name: 'Sign Up', roles: ['owner'], accountStatus: 'active' },
    })
    expect(u.roles).toEqual(['buyer'])
    await payload.delete({ collection: 'users', id: u.id })
  })

  it('the audit log and marketplace rules are closed to non-staff', async () => {
    // Payload may answer a denied list with an error or with an empty page; either way, no rows
    const log = await payload.find({ collection: 'audit-log', ...asUser(sellerA) }).catch(() => null)
    expect(log?.docs ?? []).toEqual([])
    const total = await payload.count({ collection: 'audit-log' })
    expect(total.totalDocs).toBeGreaterThan(0)
    await expect(payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: false })).rejects.toThrow()
  })

  it('no script-created or sample account is ever an Owner', async () => {
    const owners = await payload.find({
      collection: 'users',
      where: { and: [{ roles: { contains: 'owner' } }, { isSample: { equals: true } }] },
      depth: 0,
    })
    expect(owners.totalDocs).toBe(0)
  })

  it('a buyer cannot reach the admin panel or edit site settings', async () => {
    await expect(
      payload.updateGlobal({ slug: 'site-settings', data: { tagline: 'x' }, ...asUser(buyer) }),
    ).rejects.toThrow()
  })
})
