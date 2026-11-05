import type { Payload } from 'payload'
import { z } from 'zod'

import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { DISTRIBUTIONS, PHENOMENA, SATURATIONS, SECONDARY_HUES, TONES } from '@/domain/colors'
import { payout } from '@/domain/deal'
import { parseMajorInput } from '@/domain/money'
import { audit } from '@/lib/audit'
import { notifyTeam, notifyUser } from '@/lib/commerce/notify'
import type { SellerProfile, Stone, User } from '@/payload-types'

import { fraudFlags } from './fraud'
import { MarketplaceError } from './sellers'

/**
 * What a seller may write on their own listing (spec 9.4). Everything else
 * (status, featured, inspection, SKU, seller…) is set by BALTORO.
 */
export const listingSchema = z.object({
  images: z.array(z.number().int()).max(20),
  videos: z.array(z.number().int()).max(5).default([]),
  has360: z.boolean().default(false),
  gemType: z.number().int(),
  variety: z.string().trim().max(80).optional(),
  form: z.enum(STONE_FORMS.map((f) => f.value) as [string, ...string[]]),
  shape: z.number().int().optional(),
  carats: z.number().min(0).max(100000).optional(),
  grams: z.number().min(0).max(1_000_000).optional(),
  dimensions: z.object({ length: z.number().min(0).max(1000).optional(), width: z.number().min(0).max(1000).optional(), depth: z.number().min(0).max(1000).optional() }).optional(),
  pieces: z.number().int().min(1).max(100000).optional(),
  specimenMatrix: z.string().trim().max(120).optional(),
  specimenAssociated: z.array(z.string().trim().min(1).max(60)).max(12).optional(),
  colorName: z.string().trim().max(80).optional(),
  family: z.number().int().optional(),
  shade: z.number().int().optional(),
  secondaryHue: z.enum(SECONDARY_HUES.map((x) => x.value) as [string, ...string[]]).optional(),
  tone: z.enum(TONES.map((x) => x.value) as [string, ...string[]]).optional(),
  saturation: z.enum(SATURATIONS.map((x) => x.value) as [string, ...string[]]).optional(),
  distribution: z.enum(DISTRIBUTIONS.map((x) => x.value) as [string, ...string[]]).optional(),
  colorChange: z.object({ daylight: z.string().trim().max(60).optional(), incandescent: z.string().trim().max(60).optional() }).optional(),
  phenomena: z.array(z.enum(PHENOMENA.map((x) => x.value) as [string, ...string[]])).max(PHENOMENA.length).optional(),
  clarity: z.enum(['loupe-clean', 'eye-clean', 'slightly-included', 'included', 'opaque']).optional(),
  nature: z.enum(['natural', 'lab-created']),
  treatment: z.number().int(),
  treatmentNotes: z.string().trim().max(1000).optional(),
  origin: z.number().int().optional(),
  originCountry: z.string().trim().max(80).optional(),
  currency: z.enum(['USD', 'PKR']),
  pricingUnit: z.enum(['stone', 'carat', 'gram', 'kg', 'lot']),
  price: z.string().optional(), // as typed, e.g. "1,250.50"
  priceOnRequest: z.boolean().default(false),
  acceptOffers: z.boolean().default(false),
  minimumOffer: z.string().optional(),
  shortDescription: z.string().trim().max(280).optional(),
  shipsFromCity: z.string().trim().max(80).optional(),
  shipsFromCountry: z.string().trim().max(80).optional(),
  // Optional trade (wholesale) terms, per tier the Owner manages (spec 10)
  tradePrices: z.array(z.object({ tier: z.number().int(), price: z.string() })).max(10).default([]),
  tradeOnly: z.boolean().default(false),
  moq: z.number().int().min(1).max(100000).optional(),
})
export type ListingInput = z.input<typeof listingSchema>

const KEY_FACTS = ['gemType', 'nature', 'treatment', 'carats', 'grams', 'images'] as const

async function sellerOf(payload: Payload, user: User) {
  if (!user.roles?.includes('seller')) throw new MarketplaceError('Only approved sellers can list stones.')
  const profileId = typeof user.sellerProfile === 'object' ? user.sellerProfile?.id : user.sellerProfile
  if (!profileId) throw new MarketplaceError('Your shop is not set up yet.')
  const profile = (await payload.findByID({ collection: 'seller-profiles', id: profileId, depth: 0, overrideAccess: true })) as SellerProfile
  if (profile.status !== 'active') throw new MarketplaceError('Your shop is suspended. Please contact BALTORO.')
  return profile
}

/** Media ids must belong to this seller (uploaded by them). */
async function assertOwnMedia(payload: Payload, user: User, ids: number[]) {
  if (!ids.length) return
  const owned = await payload.count({
    collection: 'media',
    where: { and: [{ id: { in: ids } }, { uploadedBy: { equals: user.id } }] },
    overrideAccess: true,
  })
  if (owned.totalDocs !== new Set(ids).size) throw new MarketplaceError('One of the photos or videos is not yours.')
}

/** Commission % that would apply to this seller and form (spec 9.9). */
export async function commissionFor(payload: Payload, seller: Pick<SellerProfile, 'level' | 'commissionOverride' | 'isHouse'>, form: string) {
  if (seller.isHouse) return 0
  const s = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
  if (typeof seller.commissionOverride === 'number') return seller.commissionOverride
  const byForm = (s.commissionByForm ?? []).find((r) => r.form?.toLowerCase() === form)
  if (byForm) return byForm.percent
  return (seller.level === 'trusted' ? s.commissionTrusted : s.commissionNew) ?? s.commissionDefault
}

/** "You'll receive $X after BALTORO's commission" (spec 9.4). */
export async function payoutPreview(payload: Payload, user: User, form: string, priceMinor: number) {
  const seller = await sellerOf(payload, user)
  const pct = await commissionFor(payload, seller, form)
  return { percent: pct, ...payout(priceMinor, pct) }
}

export async function saveListing(
  payload: Payload,
  { user, input, stoneId, submit }: { user: User; input: ListingInput; stoneId?: number; submit: boolean },
): Promise<Stone> {
  const seller = await sellerOf(payload, user)
  const settings = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
  const v = listingSchema.parse(input)

  const price = v.price ? parseMajorInput(v.price) : null
  const minimumOffer = v.minimumOffer ? parseMajorInput(v.minimumOffer) : null
  if (submit) {
    if (v.images.length < (settings.minPhotos ?? 3)) throw new MarketplaceError(`Please add at least ${settings.minPhotos ?? 3} photos.`)
    if (!v.carats && !v.grams) throw new MarketplaceError('Please give the weight in carats or grams.')
    if ((v.form === 'faceted' || v.form === 'cabochon') && !(v.dimensions?.length && v.dimensions?.width))
      throw new MarketplaceError('Please give the length and width in millimeters.')
    if (v.nature === 'lab-created' && (settings.naturalOnly || !settings.allowLabCreated))
      throw new MarketplaceError('Only natural stones can be listed on BALTORO.')
    if (v.priceOnRequest && seller.level !== 'trusted') throw new MarketplaceError('Please set a price. "Price on request" is for Trusted sellers.')
    if (!v.priceOnRequest && (price === null || price <= 0)) throw new MarketplaceError('Please set a price.')
  }
  const tradePrices: { tier: number; price: number }[] = []
  for (const tp of v.tradePrices) {
    if (!tp.price.trim()) continue
    const amount = parseMajorInput(tp.price)
    if (amount === null || amount <= 0) throw new MarketplaceError('Check your trade prices: numbers only, for example 950.')
    if (price !== null && !v.priceOnRequest && amount >= price) throw new MarketplaceError('A trade price must be lower than your listed price.')
    tradePrices.push({ tier: tp.tier, price: amount })
  }
  if (v.acceptOffers && minimumOffer !== null && price !== null && minimumOffer > price)
    throw new MarketplaceError('Your minimum offer cannot be higher than the price.')
  await assertOwnMedia(payload, user, [...v.images, ...v.videos])

  const existing = stoneId ? ((await payload.findByID({ collection: 'stones', id: stoneId, depth: 0, overrideAccess: true })) as Stone) : null
  if (existing) {
    const owner = typeof existing.sellerUser === 'object' ? existing.sellerUser?.id : existing.sellerUser
    if (owner !== user.id) throw new MarketplaceError('This is not your listing.')
    if (['reserved', 'sold'].includes(existing.status)) throw new MarketplaceError('Reserved or sold stones cannot be edited.')
  }

  // New sellers: limited number of active listings
  if (!existing && seller.level !== 'trusted') {
    const active = await payload.count({
      collection: 'stones',
      where: { and: [{ seller: { equals: seller.id } }, { status: { in: ['pending', 'live', 'changes', 'paused'] } }] },
      overrideAccess: true,
    })
    if (active.totalDocs >= (settings.newSellerListingLimit ?? 20))
      throw new MarketplaceError(`New sellers can have up to ${settings.newSellerListingLimit ?? 20} listings at a time.`)
  }

  // Only approved gems: a type a seller suggested stays hidden until the Owner approves it
  const gem = await payload.findByID({ collection: 'gem-types', id: v.gemType, depth: 0, overrideAccess: true }).catch(() => null)
  if (!gem || gem.status === 'pending') throw new MarketplaceError('Choose a gem from the list.')
  // Lab-only color terms are set by staff from the lab report, never by the seller (Part C)
  if (v.shade) {
    const shade = await payload.findByID({ collection: 'color-shades', id: v.shade, depth: 0, overrideAccess: true }).catch(() => null)
    if (!shade) throw new MarketplaceError('Choose a shade from the list.')
    if (shade.labOnly) throw new MarketplaceError(`"${shade.name}" is a term set by the labs. BALTORO adds it when the lab report states it.`)
  }

  const data = {
    images: v.images,
    videos: v.videos,
    has360: v.has360,
    gemType: v.gemType,
    variety: v.variety,
    form: v.form as Stone['form'],
    shape: v.shape,
    carats: v.carats,
    grams: v.grams,
    dimensions: v.dimensions,
    pieces: v.pieces,
    specimen: v.form === 'specimen' ? { matrix: v.specimenMatrix, associated: v.specimenAssociated } : undefined,
    colorName: v.colorName,
    family: v.family,
    shade: v.shade,
    secondaryHue: v.secondaryHue as Stone['secondaryHue'],
    tone: v.tone as Stone['tone'],
    saturation: v.saturation as Stone['saturation'],
    distribution: v.distribution as Stone['distribution'],
    colorChange: v.colorChange,
    phenomena: v.phenomena as Stone['phenomena'],
    clarity: v.clarity,
    nature: v.nature,
    treatment: v.treatment,
    treatmentNotes: v.treatmentNotes,
    origin: v.origin,
    originCountry: v.originCountry,
    currency: v.currency,
    pricingUnit: v.pricingUnit,
    price,
    priceOnRequest: v.priceOnRequest,
    acceptOffers: v.acceptOffers,
    minimumOffer,
    shortDescription: v.shortDescription,
    shipsFrom: { city: v.shipsFromCity ?? seller.location?.city, country: v.shipsFromCountry ?? seller.location?.country },
    trade: { tradeOnly: v.tradeOnly, moq: v.moq ?? null, prices: tradePrices },
    seller: seller.id,
    newArrival: true,
  }

  // Status: drafts stay drafts; Trusted sellers publish directly; New sellers, and key-fact edits by them, go to review
  let status: Stone['status'] = existing?.status ?? 'draft'
  if (submit) {
    const keyChanged =
      !existing ||
      KEY_FACTS.some((k) => JSON.stringify((existing as unknown as Record<string, unknown>)[k] ?? null) !== JSON.stringify((data as Record<string, unknown>)[k] ?? null))
    if (seller.level === 'trusted') status = 'live'
    else if (!existing || existing.status !== 'live' || keyChanged) status = 'pending'
  }

  const stone = (
    existing
      ? await payload.update({ collection: 'stones', id: existing.id, data: { ...data, status }, overrideAccess: true, user, context: { listingService: true } })
      : await payload.create({ collection: 'stones', data: { ...data, status }, overrideAccess: true, user, context: { listingService: true } })
  ) as Stone

  if (submit) {
    const flags = await fraudFlags(payload, stone.id)
    await payload.update({ collection: 'stones', id: stone.id, data: { fraudFlags: flags }, overrideAccess: true, context: { disableRevalidate: true } })
    if (status === 'pending')
      await notifyTeam(
        payload,
        {
          type: 'team.listing_review',
          title: `Listing to review: ${stone.title} (${seller.shopName})`,
          lines: [flags.length ? `Automatic checks raised: ${flags.map((f) => f.detail).join(' ')}` : 'No automatic flags.'],
          link: `/admin/collections/stones/${stone.id}`,
          linkLabel: 'Review the listing',
        },
        { includeStaff: true },
      )
  }
  return stone
}

/** Staff decision on a pending listing (spec 9.4). */
export async function moderateListing(
  payload: Payload,
  { stoneId, decision, staff, note }: { stoneId: number; decision: 'approve' | 'changes' | 'reject'; staff: User; note?: string },
) {
  if (!staff.roles?.some((r) => r === 'owner' || r === 'staff')) throw new MarketplaceError('Not allowed.')
  const stone = await payload.findByID({ collection: 'stones', id: stoneId, depth: 0, overrideAccess: true })
  if (!['pending', 'changes', 'draft'].includes(stone.status)) throw new MarketplaceError('This listing is not waiting for review.')
  if (decision !== 'approve' && !note?.trim()) throw new MarketplaceError('Please write a note for the seller.')
  const to = decision === 'approve' ? 'live' : decision === 'changes' ? 'changes' : 'rejected'
  // Compare-and-set on status so two reviewers can't both decide
  const res = await payload.update({
    collection: 'stones',
    where: { and: [{ id: { equals: stone.id } }, { status: { equals: stone.status } }] },
    data: { status: to, moderation: { note: note?.trim() || null, reviewedAt: new Date().toISOString() } },
    overrideAccess: true,
  })
  if (res.docs.length !== 1) throw new MarketplaceError('Someone else just reviewed this listing.')
  await audit(payload, undefined, {
    summary: `Listing ${stone.sku}: ${decision}`,
    collectionSlug: 'stones',
    documentId: stone.id,
    field: 'moderation',
    after: { decision, note },
    actorLabel: `staff (user ${staff.id})`,
  })
  const sellerUser = typeof stone.sellerUser === 'object' ? stone.sellerUser?.id : stone.sellerUser
  if (sellerUser)
    await notifyUser(payload, sellerUser, {
      type: `listing.${decision}`,
      title: decision === 'approve' ? `Live on BALTORO: ${stone.title}` : decision === 'changes' ? `Changes requested: ${stone.title}` : `Not accepted: ${stone.title}`,
      lines: decision === 'approve' ? ['Your listing is now live in the collection.'] : [note ?? ''],
      link: `/account/selling/listings/${stone.id}`,
      linkLabel: 'Open the listing',
    })
}

/** Pause, resume, or mark sold elsewhere. Resuming a New seller's listing goes back through review only if it was never approved. */
export async function setListingStatus(payload: Payload, { user, stoneId, to }: { user: User; stoneId: number; to: 'paused' | 'live' | 'sold' }) {
  const seller = await sellerOf(payload, user)
  const stone = await payload.findByID({ collection: 'stones', id: stoneId, depth: 0, overrideAccess: true })
  const owner = typeof stone.sellerUser === 'object' ? stone.sellerUser?.id : stone.sellerUser
  if (owner !== user.id) throw new MarketplaceError('This is not your listing.')
  const allowed: Record<string, string[]> = { paused: ['live'], live: ['paused'], sold: ['live', 'paused'] }
  if (!allowed[to].includes(stone.status)) throw new MarketplaceError('That change is not possible right now.')
  const next = to === 'live' && seller.level !== 'trusted' && !stone.moderation?.reviewedAt ? 'pending' : to
  await payload.update({
    collection: 'stones',
    where: { and: [{ id: { equals: stone.id } }, { status: { equals: stone.status } }] },
    data: { status: next },
    overrideAccess: true,
  })
}

/** Copies a listing as a new draft (spec 9.5: duplicate). Photos are not copied: each stone needs its own. */
export async function duplicateListing(payload: Payload, { user, stoneId }: { user: User; stoneId: number }) {
  const seller = await sellerOf(payload, user)
  const s = await payload.findByID({ collection: 'stones', id: stoneId, depth: 0, overrideAccess: true })
  const owner = typeof s.sellerUser === 'object' ? s.sellerUser?.id : s.sellerUser
  if (owner !== user.id) throw new MarketplaceError('This is not your listing.')
  return payload.create({
    collection: 'stones',
    overrideAccess: true,
    data: {
      status: 'draft',
      seller: seller.id,
      gemType: s.gemType,
      variety: s.variety,
      form: s.form,
      shape: s.shape,
      colorName: s.colorName,
      family: s.family,
      shade: s.shade,
      clarity: s.clarity,
      nature: s.nature,
      treatment: s.treatment,
      treatmentNotes: s.treatmentNotes,
      origin: s.origin,
      originCountry: s.originCountry,
      currency: s.currency,
      pricingUnit: s.pricingUnit,
      shipsFrom: s.shipsFrom,
    },
  })
}
