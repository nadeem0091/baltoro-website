import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { submitContact, submitSellOffer, submitViewing } from '@/lib/inbox'
import type { User } from '@/payload-types'

import { cleanupTestAccounts } from './cleanup'

/**
 * Spec 13: Sell-to-BALTORO submission, plus contact and private-viewing
 * requests. These inboxes hold people's phone numbers and photos, so only
 * staff may read them. Deletes only the records it creates.
 */

let payload: Payload
let staff: User
let buyer: User
const created: { offers: number[]; photos: number[]; inquiries: number[] } = { offers: [], photos: [], inquiries: [] }
const asUser = (u: User) => ({ user: { ...u, collection: 'users' as const }, overrideAccess: false as const })

async function makeUser(email: string, roles: User['roles']) {
  return payload.create({
    collection: 'users',
    overrideAccess: true,
    disableVerificationEmail: true,
    data: { email, password: 'test-password-12345', name: 'Test Inbox', roles, accountStatus: 'active', _verified: true, isSample: true },
  }) as Promise<User>
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await cleanupTestAccounts(payload, 'test-inbox-')
  staff = await makeUser('test-inbox-staff@baltoro.test', ['staff'])
  buyer = await makeUser('test-inbox-buyer@baltoro.test', ['buyer'])
})

afterAll(async () => {
  const del = (collection: 'sell-offers' | 'sell-offer-photos' | 'inquiries', ids: number[]) =>
    ids.length ? payload.delete({ collection, where: { id: { in: ids } }, overrideAccess: true }).catch(() => null) : null
  await del('sell-offers', created.offers)
  await del('sell-offer-photos', created.photos)
  await del('inquiries', created.inquiries)
  await cleanupTestAccounts(payload, 'test-inbox-')
})

describe('Sell to BALTORO', () => {
  it('a visitor offers stones with photos; the offer arrives as New with a summary', async () => {
    const gem = (await payload.find({ collection: 'gem-types', where: { name: { equals: 'Aquamarine' } }, limit: 1, depth: 0 })).docs[0]
    const jpeg = await sharp({ create: { width: 60, height: 40, channels: 3, background: '#7FCFD6' } })
      .jpeg()
      .toBuffer()
    const offer = await submitSellOffer(
      payload,
      { name: 'Test Miner', phone: '+923001234567', country: 'Pakistan', region: 'Shigar Valley', gemType: gem.id, form: 'rough', weight: '250 g', notes: 'Test offer' },
      [
        { data: jpeg, mimetype: 'image/jpeg', name: 'a.jpg', size: jpeg.length },
        { data: Buffer.from('not an image'), mimetype: 'text/plain', name: 'b.txt', size: 12 },
      ],
      null,
    )
    created.offers.push(offer.id)
    const photos = (offer.photos ?? []).map((p) => (typeof p === 'object' ? p.id : p))
    created.photos.push(...photos)
    expect(offer.status).toBe('new')
    expect(offer.summary).toContain('Aquamarine')
    expect(photos.length).toBe(1) // the text file was refused
  })

  it('only staff can read offers and their photos; buyers and visitors cannot', async () => {
    const id = created.offers[0]
    expect((await payload.find({ collection: 'sell-offers', where: { id: { equals: id } }, ...asUser(staff) })).docs.length).toBe(1)
    await expect(payload.find({ collection: 'sell-offers', where: { id: { equals: id } }, ...asUser(buyer) })).rejects.toThrow('not allowed')
    await expect(payload.find({ collection: 'sell-offers', overrideAccess: false })).rejects.toThrow()
    await expect(payload.find({ collection: 'sell-offer-photos', overrideAccess: false })).rejects.toThrow()
    await expect(payload.find({ collection: 'sell-offer-photos', ...asUser(buyer) })).rejects.toThrow('not allowed')
    // Nobody creates offers through the API: only the form (with its checks) can
    await expect(payload.create({ collection: 'sell-offers', data: { name: 'x', phone: '1', status: 'new' }, ...asUser(buyer) })).rejects.toThrow()
  })
})

describe('contact and private viewing', () => {
  it('stores messages and viewing requests privately', async () => {
    const c = await submitContact(payload, { name: 'Test Buyer', email: 'buyer@example.com', subject: 'A stone', message: 'Is BAL-AQ-00001 still available?' }, null)
    const v = await submitViewing(
      payload,
      { name: 'Test Buyer', email: 'buyer@example.com', phone: '+12125550100', platform: 'zoom', timezone: 'America/New_York', slots: [new Date(Date.now() + 86400000).toISOString()] },
      buyer,
    )
    created.inquiries.push(c.id, v.id)
    expect(v.viewing?.slots?.length).toBe(1)
    expect(v.viewing?.timezone).toBe('America/New_York')
    await expect(payload.find({ collection: 'inquiries', where: { id: { in: [c.id, v.id] } }, ...asUser(buyer) })).rejects.toThrow('not allowed')
    expect((await payload.find({ collection: 'inquiries', where: { id: { in: [c.id, v.id] } }, ...asUser(staff) })).docs.length).toBe(2)
  })
})
