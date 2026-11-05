import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { listingSchema, saveListing } from '@/lib/marketplace/listings'
import type { ColorFamily, ColorShade, SellerProfile, Stone, User } from '@/payload-types'

import { cleanupTestAccounts } from './cleanup'

/**
 * Update 02+03 Part C: only staff change the color lists; lab-only terms cannot be used by
 * sellers, and only by staff once the report states them; a shade keeps its family.
 * Deletes only the records it creates (slugs starting test-cs-, stones "Test Colorsys …").
 */

const LEFTOVERS = { stoneTitlePrefix: 'Test Colorsys ' }
const context = { disableRevalidate: true }
let payload: Payload
let seller: User
let shop: SellerProfile
let family: ColorFamily
let otherFamily: ColorFamily
let plainShade: ColorShade
let labShade: ColorShade
let ref: Stone
const asUser = (u: User) => ({ user: { ...u, collection: 'users' as const }, overrideAccess: false as const })

const removeTestColors = async () => {
  await payload.delete({ collection: 'color-shades', where: { slug: { like: 'test-cs-' } }, overrideAccess: true, context }).catch(() => null)
  await payload.delete({ collection: 'color-families', where: { slug: { like: 'test-cs-' } }, overrideAccess: true, context }).catch(() => null)
}

const makeStone = (data: Partial<Stone>) =>
  payload.create({
    collection: 'stones',
    overrideAccess: true,
    context,
    depth: 0,
    data: { title: 'Test Colorsys stone', status: 'draft', seller: ref.seller, gemType: ref.gemType, form: 'faceted', nature: 'natural', treatment: ref.treatment, currency: 'USD', pricingUnit: 'stone', price: 100000, carats: 2, isSample: true, ...data } as never,
  }) as Promise<Stone>

beforeAll(async () => {
  payload = await getPayload({ config })
  await cleanupTestAccounts(payload, 'test-colorsys-', LEFTOVERS)
  await removeTestColors()
  ref = (await payload.find({ collection: 'stones', where: { sku: { like: 'BAL-AQ' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  family = (await payload.create({ collection: 'color-families', overrideAccess: true, context, data: { name: 'Test CS family', slug: 'test-cs-family', hex: '#123456' } })) as ColorFamily
  otherFamily = (await payload.create({ collection: 'color-families', overrideAccess: true, context, data: { name: 'Test CS other', slug: 'test-cs-other', hex: '#654321' } })) as ColorFamily
  plainShade = (await payload.create({ collection: 'color-shades', overrideAccess: true, context, data: { name: 'Test CS plain', slug: 'test-cs-plain', family: family.id, hex: '#123456' } })) as ColorShade
  labShade = (await payload.create({ collection: 'color-shades', overrideAccess: true, context, data: { name: 'Test CS lab', slug: 'test-cs-lab', family: family.id, hex: '#123456', labOnly: true } })) as ColorShade
  seller = (await payload.create({
    collection: 'users',
    overrideAccess: true,
    disableVerificationEmail: true,
    data: { email: 'test-colorsys-seller@baltoro.test', password: 'test-password-12345', name: 'Test Colorsys', roles: ['buyer', 'seller'], accountStatus: 'active', _verified: true, isSample: true },
  })) as User
  shop = (await payload.create({
    collection: 'seller-profiles',
    overrideAccess: true,
    context,
    data: { shopName: 'Test Colorsys shop', slug: 'test-colorsys-shop', status: 'active', user: seller.id, isSample: true } as never,
  })) as SellerProfile
  seller = (await payload.update({ collection: 'users', id: seller.id, data: { sellerProfile: shop.id }, overrideAccess: true, depth: 0 })) as User
})

afterAll(async () => {
  await cleanupTestAccounts(payload, 'test-colorsys-', LEFTOVERS)
  await removeTestColors()
})

describe('who may change the color lists', () => {
  it('anyone can read them; a seller cannot add, change or delete', async () => {
    expect((await payload.find({ collection: 'color-shades', where: { id: { equals: plainShade.id } }, overrideAccess: false })).totalDocs).toBe(1)
    await expect(payload.create({ collection: 'color-families', ...asUser(seller), data: { name: 'Hack', slug: 'test-cs-hack', hex: '#000000' } })).rejects.toThrow()
    await expect(payload.update({ collection: 'color-shades', id: plainShade.id, ...asUser(seller), data: { name: 'Hack' } })).rejects.toThrow()
    await expect(payload.delete({ collection: 'color-families', id: family.id, ...asUser(seller) })).rejects.toThrow()
  })
})

describe('shades and families', () => {
  it('a shade sets its own family, so the two can never disagree', async () => {
    const s = await makeStone({ family: otherFamily.id, shade: plainShade.id })
    expect(s.family).toBe(family.id)
  })
})

describe('lab-only terms', () => {
  it('cannot be saved without the "report states it" tick, even by staff', async () => {
    await expect(makeStone({ shade: labShade.id })).rejects.toThrow(/shade/i)
    const s = await makeStone({ shade: labShade.id, labColorStated: true })
    expect(s.shade).toBe(labShade.id)
  })

  it('a seller cannot choose one, in the form or through the raw API', async () => {
    const input = listingSchema.parse({
      images: [],
      gemType: ref.gemType as number,
      form: 'faceted',
      nature: 'natural',
      treatment: ref.treatment as number,
      currency: 'USD',
      pricingUnit: 'stone',
      price: '100',
      carats: 2,
      family: family.id,
      shade: labShade.id,
    })
    await expect(saveListing(payload, { user: seller, input, submit: false })).rejects.toThrow(/set by the labs/i)

    // The field that unlocks it is staff-only: a seller's "true" is dropped, so the save is refused
    await expect(
      payload.create({
        collection: 'stones',
        ...asUser(seller),
        data: { title: 'Test Colorsys hack', status: 'draft', seller: shop.id, gemType: ref.gemType, form: 'faceted', nature: 'natural', treatment: ref.treatment, currency: 'USD', pricingUnit: 'stone', price: 100000, carats: 2, shade: labShade.id, labColorStated: true, isSample: true } as never,
      }),
    ).rejects.toThrow()
  })
})
