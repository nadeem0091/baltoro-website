import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { RESEARCH_NOTE } from '@/collections/GemGuides'
import type { GemGuide, GemType, Origin, User } from '@/payload-types'

import { cleanupTestAccounts } from './cleanup'

/**
 * Gem Guides (Update 02+03 F): drafts stay private, price rows follow their visibility for
 * every kind of visitor (also through the raw API), only the Owner publishes, citations and
 * price rows are checked, and publishing approves the places the research added.
 * Creates and deletes only its own records (gem "Testguide…", places "Testguideland…",
 * users test-guides-…).
 */

const context = { disableRevalidate: true }
let payload: Payload
let gem: GemType
let owner: User
let staff: User
let trade: User
let buyer: User

const as = (u: User | null) => (u ? { user: { ...u, collection: 'users' as const }, overrideAccess: false } : { overrideAccess: false })
const SOURCES = [
  { key: 'src-one', title: 'Test source one', url: 'https://example.org/one' },
  { key: 'src-two', title: 'Test source two', url: 'https://example.org/two' },
]
const PRICE = { type: 'Testguide', tier: 'fine' as const, sizeBand: '1-3' as const, low: 10000, high: 25000, currency: 'USD', unit: 'carat' as const, market: 'retail' as const, asOf: '2026-11-01T00:00:00.000Z', confidence: 'medium' as const, cite: 'src-one, src-two' }

const removeMine = async () => {
  await payload.delete({ collection: 'gem-guides', where: { title: { like: 'Testguide' } }, overrideAccess: true, context }).catch(() => null)
  await payload.delete({ collection: 'gem-types', where: { name: { like: 'Testguide' } }, overrideAccess: true, context }).catch(() => null)
  for (let i = 0; i < 3; i++) {
    const docs = (await payload.find({ collection: 'origins', where: { name: { like: 'Testguideland' } }, limit: 50, depth: 0, overrideAccess: true })).docs
    if (!docs.length) break
    const parents = new Set(docs.map((d) => (typeof d.parent === 'object' ? d.parent?.id : d.parent)).filter(Boolean))
    for (const d of docs.filter((d) => !parents.has(d.id))) await payload.delete({ collection: 'origins', id: d.id, overrideAccess: true, context }).catch(() => null)
  }
}

const makeUser = (email: string, roles: User['roles']) =>
  payload.create({
    collection: 'users',
    overrideAccess: true,
    disableVerificationEmail: true,
    data: { email, password: 'test-password-12345', name: 'Test Guides', roles, accountStatus: 'active', _verified: true, isSample: true },
  }) as Promise<User>

const newGuide = (data: Partial<GemGuide> = {}, n = 1) =>
  payload.create({
    collection: 'gem-guides',
    overrideAccess: true,
    context,
    data: { title: `Testguide ${n}`, gem: gem.id, status: 'draft', sources: SOURCES, prices: [PRICE], ...data } as never,
  }) as Promise<GemGuide>

beforeAll(async () => {
  payload = await getPayload({ config })
  await cleanupTestAccounts(payload, 'test-guides-')
  await removeMine()
  gem = (await payload.create({ collection: 'gem-types', overrideAccess: true, context, data: { name: 'Testguide Gem', slug: 'testguide-gem', level: 'gem', color: '#7FCFD6' } })) as GemType
  owner = await makeUser('test-guides-owner@baltoro.test', ['owner'])
  staff = await makeUser('test-guides-staff@baltoro.test', ['staff'])
  trade = await makeUser('test-guides-trade@baltoro.test', ['buyer', 'trade'])
  buyer = await makeUser('test-guides-buyer@baltoro.test', ['buyer'])
})

afterAll(async () => {
  await removeMine()
  await cleanupTestAccounts(payload, 'test-guides-')
})

describe('gem guides', () => {
  it('keeps drafts and guides in review away from the public, and takes its address from the gem', async () => {
    const g = await newGuide()
    expect(g.slug).toBe(gem.slug)
    for (const status of ['draft', 'review'] as const) {
      await payload.update({ collection: 'gem-guides', id: g.id, data: { status }, overrideAccess: true, context })
      expect((await payload.find({ collection: 'gem-guides', where: { id: { equals: g.id } }, ...as(null) })).docs).toHaveLength(0)
      expect((await payload.find({ collection: 'gem-guides', where: { id: { equals: g.id } }, ...as(buyer) })).docs).toHaveLength(0)
      expect((await payload.find({ collection: 'gem-guides', where: { id: { equals: g.id } }, ...as(staff) })).docs).toHaveLength(1)
    }
    await payload.delete({ collection: 'gem-guides', id: g.id, overrideAccess: true, context })
  })

  it('shows price rows only as the visibility allows, for every visitor', async () => {
    const g = await newGuide({ status: 'published', lastReviewed: '2026-11-01T00:00:00.000Z' })
    const pricesFor = async (u: User | null) => {
      const doc = (await payload.find({ collection: 'gem-guides', where: { id: { equals: g.id } }, ...as(u) })).docs[0] as GemGuide | undefined
      expect(doc).toBeTruthy()
      return Array.isArray(doc!.prices) && doc!.prices.length > 0
    }
    const set = (priceVisibility: 'public' | 'trade' | 'hidden') => payload.update({ collection: 'gem-guides', id: g.id, data: { priceVisibility }, overrideAccess: true, context })

    await set('hidden')
    expect([await pricesFor(null), await pricesFor(buyer), await pricesFor(trade), await pricesFor(staff)]).toEqual([false, false, false, true])
    await set('trade')
    expect([await pricesFor(null), await pricesFor(buyer), await pricesFor(trade), await pricesFor(staff)]).toEqual([false, false, true, true])
    await set('public')
    expect([await pricesFor(null), await pricesFor(buyer), await pricesFor(trade)]).toEqual([true, true, true])

    // Empty = the global setting (Hidden unless the Owner changed it)
    await payload.update({ collection: 'gem-guides', id: g.id, data: { priceVisibility: null }, overrideAccess: true, context })
    const global = (await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true })).guidePriceVisibility
    expect(await pricesFor(null)).toBe(global === 'public')

    await payload.delete({ collection: 'gem-guides', id: g.id, overrideAccess: true, context })
  })

  it('lets only the Owner publish, and stamps the review for 12 months', async () => {
    const g = await newGuide()
    await expect(payload.update({ collection: 'gem-guides', id: g.id, data: { status: 'published' }, ...as(staff), context })).rejects.toThrow(/Only the Owner/)
    const ok = await payload.update({ collection: 'gem-guides', id: g.id, data: { status: 'review' }, ...as(staff), context })
    expect(ok.status).toBe('review')
    const pub = (await payload.update({ collection: 'gem-guides', id: g.id, data: { status: 'published' }, ...as(owner), context })) as GemGuide
    expect(pub.lastReviewed).toBeTruthy()
    const months = (new Date(pub.reviewAgain!).getTime() - new Date(pub.lastReviewed!).getTime()) / (1000 * 60 * 60 * 24 * 30.4)
    expect(Math.round(months)).toBe(12)
    expect(typeof pub.reviewer === 'object' ? pub.reviewer?.id : pub.reviewer).toBe(owner.id)
    await payload.delete({ collection: 'gem-guides', id: g.id, overrideAccess: true, context })
  })

  it('refuses unknown source keys and impossible price rows', async () => {
    await expect(newGuide({ glance: { family: 'Test', cite: 'src-one, nowhere' } })).rejects.toThrow(/nowhere/)
    await expect(newGuide({ prices: [{ ...PRICE, low: 30000, high: 20000 }] })).rejects.toThrow(/low price is above/)
    await expect(newGuide({ prices: [{ ...PRICE, low: 100.5 }] })).rejects.toThrow(/whole number of cents/)
    expect((await payload.find({ collection: 'gem-guides', where: { title: { like: 'Testguide' } }, overrideAccess: true })).docs).toHaveLength(0)
  })

  it('approves the places its research added when the guide is published', async () => {
    const country = (await payload.create({
      collection: 'origins',
      overrideAccess: true,
      context,
      data: { name: 'Testguideland', slug: 'testguideland', kind: 'country', country: 'Testguideland', lat: 10, lng: 10, status: 'pending', suggestionNote: `${RESEARCH_NOTE} Testguide` },
    })) as Origin
    const place = (await payload.create({
      collection: 'origins',
      overrideAccess: true,
      context,
      data: { name: 'Testguideland Valley', slug: 'testguideland-valley', kind: 'locality', parent: country.id, country: 'Testguideland', lat: 10.2, lng: 10.3, status: 'pending', suggestionNote: `${RESEARCH_NOTE} Testguide` },
    })) as Origin
    const g = await newGuide({ localities: [{ origin: place.id, country: 'Testguideland', locality: 'Testguideland Valley', activity: 'active' }] })
    expect((await payload.findByID({ collection: 'origins', id: place.id, overrideAccess: true })).status).toBe('pending')
    await payload.update({ collection: 'gem-guides', id: g.id, data: { status: 'published' }, ...as(owner), context })
    expect((await payload.findByID({ collection: 'origins', id: place.id, overrideAccess: true })).status).toBe('approved')
    expect((await payload.findByID({ collection: 'origins', id: country.id, overrideAccess: true })).status).toBe('approved')
    await payload.delete({ collection: 'gem-guides', id: g.id, overrideAccess: true, context })
  })
})
