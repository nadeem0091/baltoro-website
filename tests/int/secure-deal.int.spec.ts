import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { checkout } from '@/lib/commerce/checkout'
import { act, actOnOrder, DealError } from '@/lib/commerce/deal-service'
import { runScheduledChecks } from '@/lib/commerce/scheduled'
import type { Order, Stone, User } from '@/payload-types'

/**
 * Spec 13, test 1: buy a BALTORO stone → payment confirmed → shipped →
 * accepted, plus the guards around it. Uses its own test stones and users.
 */

let payload: Payload
let owner: User
let staff: User
let buyer: User
let otherBuyer: User
const stones: Stone[] = []
const DAY = 24 * 3600_000
const address = { name: 'Test Buyer', line1: '1 Test Street', city: 'New York', country: 'ZZ', phone: '+10000000000' }

async function makeUser(email: string, roles: User['roles']) {
  await payload.delete({ collection: 'users', where: { email: { equals: email } }, overrideAccess: true })
  return payload.create({
    collection: 'users',
    overrideAccess: true,
    disableVerificationEmail: true,
    data: { email, password: 'test-password-12345', name: email.split('@')[0], roles, accountStatus: 'active', _verified: true },
  }) as Promise<User>
}

async function makeStone(title: string) {
  const ref = await payload.find({ collection: 'stones', where: { sku: { like: 'BAL-AQ' } }, limit: 1, depth: 0, overrideAccess: true })
  const base = ref.docs[0]
  return payload.create({
    collection: 'stones',
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: {
      title,
      status: 'live',
      gemType: base.gemType,
      form: 'faceted',
      nature: 'natural',
      treatment: base.treatment,
      currency: 'USD',
      pricingUnit: 'stone',
      price: 50000,
      isSample: true,
    },
  }) as Promise<Stone>
}

const orderOf = async (id: number) => (await payload.findByID({ collection: 'orders', id, depth: 0, overrideAccess: true })) as Order
const stoneStatus = async (id: number) => (await payload.findByID({ collection: 'stones', id, depth: 0, overrideAccess: true })).status

beforeAll(async () => {
  payload = await getPayload({ config })
  owner = await makeUser('test-owner@baltoro.test', ['owner'])
  staff = await makeUser('test-staff@baltoro.test', ['staff'])
  buyer = await makeUser('test-deal-buyer@baltoro.test', ['buyer'])
  otherBuyer = await makeUser('test-other-buyer@baltoro.test', ['buyer'])
  stones.push(await makeStone('Test Secure Deal Stone A'), await makeStone('Test Secure Deal Stone B'))
})

afterAll(async () => {
  for (const s of stones) {
    const orders = await payload.find({ collection: 'orders', where: { 'items.stone': { equals: s.id } }, depth: 0, overrideAccess: true })
    for (const o of orders.docs) {
      await payload.delete({ collection: 'deals', where: { order: { equals: o.id } }, overrideAccess: true })
      await payload.delete({ collection: 'orders', id: o.id, overrideAccess: true })
    }
    await payload.delete({ collection: 'stones', id: s.id, overrideAccess: true })
  }
  for (const u of [owner, staff, buyer, otherBuyer]) {
    await payload.delete({ collection: 'notifications', where: { user: { equals: u.id } }, overrideAccess: true })
    await payload.delete({ collection: 'users', id: u.id, overrideAccess: true })
  }
})

describe('Secure Deal for a BALTORO stone', () => {
  let order: Order

  it('checkout reserves the stone and, with no fee rule, waits for a shipping quote', async () => {
    ;[order] = await checkout(payload, { user: buyer, stoneIds: [stones[0].id], address })
    expect(order.status).toBe('awaiting_quote')
    expect(order.subtotal).toBe(50000)
    expect(await stoneStatus(stones[0].id)).toBe('reserved')
  })

  it('a second buyer cannot reserve the same stone, nor read the order', async () => {
    await expect(checkout(payload, { user: otherBuyer, stoneIds: [stones[0].id], address })).rejects.toThrow(DealError)
    const seen = await payload.find({ collection: 'orders', overrideAccess: false, user: { ...otherBuyer, collection: 'users' } as never })
    expect(seen.docs.map((o) => o.id)).not.toContain(order.id)
  })

  it('the owner sets the quote; the buyer pays and uploads proof', async () => {
    await actOnOrder(payload, { orderId: order.id, action: 'set_shipping_quote', who: owner, input: { shippingFee: 4500 } })
    expect((await orderOf(order.id)).total).toBe(54500)
    await actOnOrder(payload, { orderId: order.id, action: 'submit_payment_proof', who: buyer, input: { reference: 'WIRE-123' } })
    expect((await orderOf(order.id)).status).toBe('payment_review')
  })

  it('only the Owner can confirm the payment', async () => {
    for (const who of [buyer, staff, otherBuyer])
      await expect(actOnOrder(payload, { orderId: order.id, action: 'confirm_payment', who })).rejects.toThrow(DealError)
    await actOnOrder(payload, { orderId: order.id, action: 'confirm_payment', who: owner })
    const deals = await payload.find({ collection: 'deals', where: { order: { equals: order.id } }, overrideAccess: true })
    expect(deals.docs[0].status).toBe('preparing') // paid → preparing automatically for BALTORO stones
    expect(await stoneStatus(stones[0].id)).toBe('sold')
  })

  it('ships with tracking, is delivered, and is auto-accepted after the inspection period', async () => {
    const deals = await payload.find({ collection: 'deals', where: { order: { equals: order.id } }, overrideAccess: true })
    const dealId = deals.docs[0].id
    await expect(act(payload, { dealId, action: 'ship_to_buyer', who: staff })).rejects.toThrow('tracking')
    await act(payload, { dealId, action: 'ship_to_buyer', who: staff, input: { tracking: { carrier: 'DHL', number: '123' } } })
    const t0 = new Date()
    await act(payload, { dealId, action: 'mark_delivered', who: staff, now: t0 })
    // Nothing happens before the period ends
    await runScheduledChecks(payload, new Date(t0.getTime() + 2 * DAY), { orderIds: [order.id] })
    expect((await payload.findByID({ collection: 'deals', id: dealId, overrideAccess: true })).status).toBe('delivered')
    // After it ends: accepted, then completed (no payout step for BALTORO stones)
    await runScheduledChecks(payload, new Date(t0.getTime() + 8 * DAY), { orderIds: [order.id] })
    expect((await payload.findByID({ collection: 'deals', id: dealId, overrideAccess: true })).status).toBe('completed')
    expect((await orderOf(order.id)).status).toBe('completed')
  })

  it('an unpaid order expires and the stone goes back on sale', async () => {
    const settings = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true })
    const [unpaid] = await checkout(payload, { user: buyer, stoneIds: [stones[1].id], address })
    expect(await stoneStatus(stones[1].id)).toBe('reserved')
    await runScheduledChecks(payload, new Date(Date.now() + (settings.reservationHours + 1) * 3600_000), { orderIds: [unpaid.id] })
    expect((await orderOf(unpaid.id)).status).toBe('cancelled')
    expect(await stoneStatus(stones[1].id)).toBe('live')
  })
})
