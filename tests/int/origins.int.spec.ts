import config from '@payload-config'
import { getPayload, type Payload, type PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { mergeOrigin } from '@/lib/marketplace/origin-merge'
import { suggestOrigin } from '@/lib/marketplace/origin-suggestions'
import type { Origin, User } from '@/payload-types'

import { cleanupTestAccounts } from './cleanup'

/**
 * Origins tree (Update 02+03 D): places sellers add stay hidden until approved, coordinates
 * are kept at area level, country/region follow the tree, and duplicates merge with a redirect.
 * Creates and deletes only its own records (names starting "Testland", user test-origins-).
 */

const context = { disableRevalidate: true }
let payload: Payload
let seller: User

const mine = { name: { like: 'Testland' } }
const removeTestOrigins = async () => {
  // Children first, so no parent is left pointing at a deleted place
  for (let i = 0; i < 4; i++) {
    const docs = (await payload.find({ collection: 'origins', where: mine, limit: 200, depth: 0, overrideAccess: true })).docs
    if (!docs.length) break
    const parents = new Set(docs.map((d) => (typeof d.parent === 'object' ? d.parent?.id : d.parent)).filter(Boolean))
    for (const d of docs.filter((d) => !parents.has(d.id))) await payload.delete({ collection: 'origins', id: d.id, overrideAccess: true, context }).catch(() => null)
  }
  await payload.delete({ collection: 'redirects', where: { from: { like: '/origin/testland' } }, overrideAccess: true, context }).catch(() => null)
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await cleanupTestAccounts(payload, 'test-origins-')
  await removeTestOrigins()
  seller = (await payload.create({
    collection: 'users',
    overrideAccess: true,
    disableVerificationEmail: true,
    data: { email: 'test-origins-seller@baltoro.test', password: 'test-password-12345', name: 'Test Origins', roles: ['seller'], accountStatus: 'active', _verified: true, isSample: true },
  })) as User
})

afterAll(async () => {
  await removeTestOrigins()
  await cleanupTestAccounts(payload, 'test-origins-')
})

describe('origins', () => {
  it('keeps a place a seller adds hidden, with its levels, at area level', async () => {
    const r = await suggestOrigin(payload, { user: seller, name: 'Testland Valley', country: 'Testland', region: 'Testland North', lat: 12.3456, lng: 45.6789 })
    expect(r.result).toBe('created')
    const place = (await payload.findByID({ collection: 'origins', id: r.id, depth: 0, overrideAccess: true })) as Origin
    expect(place).toMatchObject({ status: 'pending', kind: 'locality', country: 'Testland', region: 'Testland North', lat: 12.3, lng: 45.7 })

    const publicView = await payload.find({ collection: 'origins', where: mine, overrideAccess: false, depth: 0 })
    expect(publicView.docs).toHaveLength(0)
    const staffView = await payload.find({ collection: 'origins', where: mine, overrideAccess: true, depth: 0 })
    expect(staffView.docs.map((d) => d.kind).sort()).toEqual(['country', 'locality', 'region'])
  })

  it('finds an existing place by name or spelling instead of adding it twice', async () => {
    const again = await suggestOrigin(payload, { user: seller, name: 'testland  valley', country: 'TESTLAND', region: 'Testland North' })
    expect(again.result).toBe('exists')
  })

  it('refuses a buyer', async () => {
    const buyer = { ...seller, roles: ['buyer'] } as User
    await expect(suggestOrigin(payload, { user: buyer, name: 'Testland Hill', country: 'Testland' })).rejects.toThrow(/sellers/)
  })

  it('rounds coordinates the Owner types in too', async () => {
    const doc = await payload.create({
      collection: 'origins',
      overrideAccess: true,
      context,
      data: { name: 'Testland Exact', slug: 'testland-exact', kind: 'country', lat: 1.23456, lng: -7.65432 } as never,
    })
    expect([doc.lat, doc.lng]).toEqual([1.2, -7.7])
    expect(doc.country).toBe('Testland Exact')
  })

  it('merges a duplicate: children move, its name stays as a spelling, its address redirects', async () => {
    const country = (await payload.find({ collection: 'origins', where: { and: [mine, { kind: { equals: 'country' } }, { slug: { equals: 'testland' } }] }, overrideAccess: true, depth: 0 })).docs[0]
    await payload.update({ collection: 'origins', id: country.id, data: { status: 'approved' }, overrideAccess: true, context })
    const dupe = await payload.create({
      collection: 'origins',
      overrideAccess: true,
      context,
      data: { name: 'Testland Republic', slug: 'testland-republic', kind: 'country' } as never,
    })
    const child = await payload.create({
      collection: 'origins',
      overrideAccess: true,
      context,
      data: { name: 'Testland Mine Area', slug: 'testland-mine-area', kind: 'locality', parent: dupe.id } as never,
    })
    expect(child.country).toBe('Testland Republic')

    await mergeOrigin(payload, { payload } as unknown as PayloadRequest, dupe.id, country.id)
    const moved = await payload.findByID({ collection: 'origins', id: child.id, depth: 0, overrideAccess: true })
    expect(typeof moved.parent === 'object' ? moved.parent?.id : moved.parent).toBe(country.id)
    const into = await payload.findByID({ collection: 'origins', id: country.id, depth: 0, overrideAccess: true })
    expect(into.aliases).toContain('Testland Republic')
    const redirect = await payload.find({ collection: 'redirects', where: { from: { equals: '/origin/testland-republic' } }, overrideAccess: true, depth: 0 })
    expect(redirect.docs[0]?.to?.url).toBe('/origin/testland')
  })
})
