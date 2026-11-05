import config from '@payload-config'
import { getPayload, type Payload, type PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { mergeGemType } from '@/lib/marketplace/gem-merge'
import { suggestGemType } from '@/lib/marketplace/gem-suggestions'
import type { GemType, Stone, User } from '@/payload-types'

import { cleanupTestAccounts } from './cleanup'

/**
 * Update 02+03 B1, B4, B5: the gem tree. Seller suggestions stay hidden until approved, the
 * tree can only be changed by staff, stones keep their address, and merging loses nothing.
 * Deletes only the records it creates (slugs starting test-gt-).
 */

const LEFTOVERS = { stoneTitlePrefix: 'Test Gemtree ' }
let payload: Payload
let seller: User
let buyer: User
let parentGem: GemType
let stone: Stone
const asUser = (u: User) => ({ user: { ...u, collection: 'users' as const }, overrideAccess: false as const })
const context = { disableRevalidate: true }

const removeTestGems = async () => {
  const docs = await payload.find({ collection: 'gem-types', where: { slug: { like: 'test-gt-' } }, limit: 100, depth: 0, overrideAccess: true })
  for (const d of docs.docs) await payload.delete({ collection: 'gem-types', id: d.id, overrideAccess: true, context }).catch(() => null)
  await payload.delete({ collection: 'redirects', where: { from: { like: '/gems/test-gt-' } }, overrideAccess: true, context }).catch(() => null)
}

const makeNode = (slug: string, data: Partial<GemType> = {}) =>
  payload.create({
    collection: 'gem-types',
    overrideAccess: true,
    context,
    data: { name: slug.replace(/-/g, ' '), slug, color: '#7FCFD6', level: 'type', ...data } as never,
  }) as Promise<GemType>

async function makeUser(email: string, roles: User['roles']) {
  return payload.create({
    collection: 'users',
    overrideAccess: true,
    disableVerificationEmail: true,
    data: { email, password: 'test-password-12345', name: 'Test Gemtree', roles, accountStatus: 'active', _verified: true, isSample: true },
  }) as Promise<User>
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await cleanupTestAccounts(payload, 'test-gemtree-', LEFTOVERS)
  await removeTestGems()
  seller = await makeUser('test-gemtree-seller@baltoro.test', ['buyer', 'seller'])
  buyer = await makeUser('test-gemtree-buyer@baltoro.test', ['buyer'])
  parentGem = await makeNode('test-gt-parent', { level: 'gem', menuGem: true })
})

afterAll(async () => {
  await cleanupTestAccounts(payload, 'test-gemtree-', LEFTOVERS)
  await removeTestGems()
})

describe('the tree', () => {
  it('a type uses its menu gem for stone addresses; a menu gem uses itself', async () => {
    const child = await makeNode('test-gt-child', { parent: parentGem.id })
    const grandchild = await makeNode('test-gt-grandchild', { parent: child.id, level: 'subtype' })
    expect(parentGem.urlGem).toBe('test-gt-parent')
    expect(child.urlGem).toBe('test-gt-parent')
    expect(grandchild.urlGem).toBe('test-gt-parent')
    // A node with no menu gem above it uses itself
    const family = await makeNode('test-gt-family', { level: 'family' })
    expect(family.urlGem).toBe('test-gt-family')
  })

  it('when a type becomes a menu gem, the types beneath it follow', async () => {
    const child = (await payload.find({ collection: 'gem-types', where: { slug: { equals: 'test-gt-child' } }, depth: 0, overrideAccess: true })).docs[0]
    await payload.update({ collection: 'gem-types', id: child.id, data: { menuGem: true }, overrideAccess: true, context })
    const grandchild = (await payload.find({ collection: 'gem-types', where: { slug: { equals: 'test-gt-grandchild' } }, depth: 0, overrideAccess: true })).docs[0]
    expect(grandchild.urlGem).toBe('test-gt-child')
    await payload.update({ collection: 'gem-types', id: child.id, data: { menuGem: false }, overrideAccess: true, context })
  })

  it('a stone linked to a type keeps its address when moved between types of one gem', async () => {
    const ref = (await payload.find({ collection: 'stones', where: { sku: { like: 'BAL-AQ' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
    const child = (await payload.find({ collection: 'gem-types', where: { slug: { equals: 'test-gt-child' } }, depth: 0, overrideAccess: true })).docs[0]
    stone = (await payload.create({
      collection: 'stones',
      overrideAccess: true,
      context,
      data: { title: 'Test Gemtree stone', status: 'live', seller: ref.seller, gemType: parentGem.id, form: 'specimen', nature: 'natural', treatment: ref.treatment, currency: 'USD', pricingUnit: 'stone', price: 100000, grams: 40, dimensions: { length: 62, width: 30, depth: 20 }, isSample: true } as never,
    })) as Stone
    const slugBefore = stone.slug
    const moved = (await payload.update({ collection: 'stones', id: stone.id, data: { gemType: child.id }, depth: 1, overrideAccess: true, context })) as Stone
    expect(moved.slug).toBe(slugBefore)
    expect((moved.gemType as GemType).urlGem).toBe('test-gt-parent')
    // The collector size class is worked out from the largest dimension (6.2 cm)
    expect(moved.specimen?.sizeClass).toBe('small-cabinet')
  })
})

describe('who may change it', () => {
  it('nobody but staff can create, change or delete tree nodes through the API', async () => {
    await expect(
      payload.create({ collection: 'gem-types', ...asUser(seller), data: { name: 'test gt hack', slug: 'test-gt-hack', color: '#ffffff', level: 'type' } as never }),
    ).rejects.toThrow()
    await expect(payload.update({ collection: 'gem-types', id: parentGem.id, ...asUser(seller), data: { name: 'Hacked' } })).rejects.toThrow()
    await expect(payload.delete({ collection: 'gem-types', id: parentGem.id, ...asUser(buyer) })).rejects.toThrow()
  })
})

describe('seller suggestions', () => {
  it('a suggestion is hidden from visitors, sellers and buyers until approved', async () => {
    expect(await suggestGemType(payload, { user: seller, parentId: parentGem.id, name: 'Test GT Suggestion' })).toBe('created')
    const where = { slug: { equals: 'test-gt-suggestion' } }
    const raw = (await payload.find({ collection: 'gem-types', where, depth: 0, overrideAccess: true })).docs[0]
    expect(raw.status).toBe('pending')
    expect(typeof raw.suggestedBy === 'object' ? raw.suggestedBy?.id : raw.suggestedBy).toBe(seller.id)

    expect((await payload.find({ collection: 'gem-types', where, overrideAccess: false })).totalDocs).toBe(0)
    expect((await payload.find({ collection: 'gem-types', where, ...asUser(seller) })).totalDocs).toBe(0)
    expect((await payload.find({ collection: 'gem-types', where, ...asUser(buyer) })).totalDocs).toBe(0)

    await payload.update({ collection: 'gem-types', id: raw.id, data: { status: 'approved' }, overrideAccess: true, context })
    expect((await payload.find({ collection: 'gem-types', where, overrideAccess: false })).totalDocs).toBe(1)
  })

  it('a name already in the tree is not added twice, and buyers cannot suggest', async () => {
    expect(await suggestGemType(payload, { user: seller, parentId: parentGem.id, name: 'test gt suggestion' })).toBe('exists')
    await expect(suggestGemType(payload, { user: buyer, parentId: parentGem.id, name: 'Test GT Buyer' })).rejects.toThrow()
  })
})

describe('merging a duplicate', () => {
  it('moves stones and children, keeps the old name as an alias and redirects the old address', async () => {
    const dupe = await makeNode('test-gt-dupe', { parent: parentGem.id, name: 'Test GT Dupe', aliases: ['Test GT Old'] })
    const dupeChild = await makeNode('test-gt-dupe-child', { parent: dupe.id, level: 'subtype' })
    const into = await makeNode('test-gt-into', { parent: parentGem.id, name: 'Test GT Into' })
    await payload.update({ collection: 'stones', id: stone.id, data: { gemType: dupe.id }, overrideAccess: true, context })

    const req = { payload, user: undefined } as unknown as PayloadRequest
    const result = await mergeGemType(payload, req, dupe.id, into.id).catch((e: Error) => {
      // revalidateTag needs a Next.js request; everything before it has already happened
      if (!/static generation store|revalidateTag/i.test(e.message)) throw e
      return null
    })
    if (result) expect(result.stones).toBe(1)

    const after = (await payload.findByID({ collection: 'stones', id: stone.id, depth: 0, overrideAccess: true })) as Stone
    expect(after.gemType).toBe(into.id)
    const child = await payload.findByID({ collection: 'gem-types', id: dupeChild.id, depth: 0, overrideAccess: true })
    expect(typeof child.parent === 'object' ? child.parent?.id : child.parent).toBe(into.id)
    const target = await payload.findByID({ collection: 'gem-types', id: into.id, depth: 0, overrideAccess: true })
    expect(target.aliases).toEqual(expect.arrayContaining(['Test GT Dupe', 'Test GT Old']))
    expect((await payload.find({ collection: 'gem-types', where: { id: { equals: dupe.id } }, overrideAccess: true })).totalDocs).toBe(0)
    const redirect = (await payload.find({ collection: 'redirects', where: { from: { equals: '/gems/test-gt-dupe' } }, overrideAccess: true })).docs[0]
    expect(redirect.to?.url).toBe('/gems/test-gt-into')
  })

  it('refuses to merge a gem into one of its own types', async () => {
    const child = (await payload.find({ collection: 'gem-types', where: { slug: { equals: 'test-gt-child' } }, depth: 0, overrideAccess: true })).docs[0]
    await expect(mergeGemType(payload, { payload } as unknown as PayloadRequest, parentGem.id, child.id)).rejects.toThrow(/its own types/)
  })
})
