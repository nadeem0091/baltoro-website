import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeValidateHook,
  PayloadRequest,
} from 'payload'
import { revalidateTag } from 'next/cache'
import { APIError, ValidationError } from 'payload'

import { specimenSizeClass } from '@/domain/specimen'
import { isStaffUser } from '@/access'
import { rankScore, totalUsdMinor } from '@/domain/pricing'
import { audit } from '@/lib/audit'
import { maxSuffix, nextCounter } from '@/lib/counters'
import { getRates } from '@/lib/currency'
import { STONE_FORMS } from '@/components/stone/gem-art-options'

type Rel = number | string | { id: number | string } | null | undefined
const relId = (v: Rel) => (v && typeof v === 'object' ? v.id : v) ?? null

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

async function nameOf(req: PayloadRequest, collection: 'shapes', id: Rel) {
  const key = relId(id)
  if (!key) return null
  const doc = await req.payload.findByID({ collection, id: key, depth: 0, req, overrideAccess: true })
  return doc?.name ?? null
}

/** "Ruby" → "Rubies", "Quartz" → "Quartz", "Spinel" → "Spinels" */
export function plural(word: string) {
  if (/[sxz]$/i.test(word)) return word
  if (/[^aeiou]y$/i.test(word)) return word.slice(0, -1) + 'ies'
  return word + 's'
}

/** "4.21 ct Oval Aquamarine", "Aquamarine Specimen, 182 g", "Parcel of 24 Spinels, 18.4 ct" */
export function buildTitle(s: {
  gem: string
  shape?: string | null
  form: string
  carats?: number | null
  grams?: number | null
  pieces?: number | null
}) {
  const ct = s.carats ? `${s.carats.toFixed(2)} ct` : null
  const g = s.grams ? `${s.grams} g` : null
  switch (s.form) {
    case 'faceted':
      return [ct, s.shape === 'Emerald' ? 'Emerald-cut' : s.shape, s.gem].filter(Boolean).join(' ')
    case 'cabochon':
      return [ct, s.gem, 'Cabochon'].filter(Boolean).join(' ')
    case 'parcel':
      return `Parcel of ${s.pieces ?? ''} ${plural(s.gem)}`.replace(/\s+/g, ' ').trim() + (ct ? `, ${ct}` : '')
    case 'bead':
      return `${s.gem} Beads` + (ct ? `, ${ct}` : g ? `, ${g}` : '')
    default: {
      const form = STONE_FORMS.find((f) => f.value === s.form)?.label ?? ''
      return `${s.gem} ${form}`.trim() + (g ? `, ${g}` : ct ? `, ${ct}` : '')
    }
  }
}

export const prepareStone: CollectionBeforeValidateHook = async ({ data, originalDoc, operation, req, context }) => {
  if (!data) return data
  const merged = { ...(originalDoc ?? {}), ...data }
  const staff = isStaffUser(req.user)

  if (merged.nature === 'imitation') {
    throw new APIError('Imitations cannot be listed on BALTORO.', 400, null, true)
  }

  // Sellers can only list under their own shop, and new listings go to review.
  // (The listing service enforces the seller rules itself and may publish for Trusted sellers.)
  if (!staff && req.user?.collection === 'users' && !context.listingService) {
    const own = relId(req.user.sellerProfile as Rel)
    if (!own) throw new APIError('Only approved sellers can list stones.', 403, null, true)
    data.seller = own
    if (operation === 'create') data.status = 'pending'
  }

  // Default seller: BALTORO itself
  let sellerId = relId((data.seller ?? merged.seller) as Rel)
  if (!sellerId) {
    const house = await req.payload.find({
      collection: 'seller-profiles',
      where: { isHouse: { equals: true } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    sellerId = house.docs[0]?.id ?? null
    if (sellerId) data.seller = sellerId
  }
  let sellerVerified = false
  if (sellerId) {
    const profile = await req.payload.findByID({
      collection: 'seller-profiles',
      id: sellerId,
      depth: 0,
      overrideAccess: true,
      req,
    })
    data.sellerUser = relId(profile?.user as Rel)
    sellerVerified = Boolean(profile?.verified)
  }

  const gemKey = relId(merged.gemType)
  const gemDoc = gemKey
    ? await req.payload.findByID({ collection: 'gem-types', id: gemKey, depth: 0, overrideAccess: true, req })
    : null
  const gem = gemDoc?.name ?? null

  // Derived fields for filters and sorting (spec 7.3, 4.10)
  if (!merged.family && gemDoc?.colors?.length) data.family = relId(gemDoc.colors[0] as never)
  const shadeKey = relId(merged.shade)
  if (shadeKey) {
    const shade = await req.payload.findByID({ collection: 'color-shades', id: shadeKey, depth: 0, overrideAccess: true, req })
    if (shade.labOnly && !merged.labColorStated) {
      throw new ValidationError({
        collection: 'stones',
        errors: [{ path: 'shade', message: `"${shade.name}" is a lab-only term: tick "The lab report states this color term" first.` }],
      })
    }
    // A shade belongs to one family, so the two can never disagree
    data.family = relId(shade.family)
  }
  const rates = await getRates(req.payload)
  data.priceUsd = totalUsdMinor(
    {
      price: merged.price,
      currency: merged.currency ?? 'USD',
      unit: merged.pricingUnit ?? 'stone',
      carats: merged.carats,
      grams: merged.grams,
      priceOnRequest: merged.priceOnRequest,
    },
    rates,
  )
  data.priceSortAsc = data.priceUsd ?? Number.MAX_SAFE_INTEGER
  data.priceSortDesc = data.priceUsd ?? -1
  data.hasVideo = Array.isArray(merged.videos) && merged.videos.length > 0
  const settings = await req.payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0, req })
  data.rankScore = rankScore(
    {
      hasPhotos: Array.isArray(merged.images) && merged.images.length > 0,
      hasVideo: data.hasVideo,
      sellerVerified,
      baltoroVerified: Boolean(merged.inspection?.verified),
      featured: Boolean(merged.featured),
    },
    settings.defaultSortBoost ?? {},
  )

  if (operation === 'create' && !merged.sku) {
    const code = (gem ?? 'GM').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'GM'
    const n = await nextCounter(req.payload, 'stone-sku', async () => {
      const existing = await req.payload.find({
        collection: 'stones',
        limit: 100000,
        depth: 0,
        select: { sku: true },
        overrideAccess: true,
        req,
      })
      return maxSuffix(existing.docs.map((d) => d.sku))
    })
    data.sku = `BAL-${code}-${String(n).padStart(5, '0')}`
  }

  if (!merged.title && gem) {
    const shape = merged.form === 'faceted' ? await nameOf(req, 'shapes', merged.shape) : null
    data.title = buildTitle({
      gem,
      shape,
      form: merged.form,
      carats: merged.carats,
      grams: merged.grams,
      pieces: merged.pieces,
    })
  }

  const title = data.title ?? merged.title
  const sku = data.sku ?? merged.sku
  if (title && sku) data.slug = slugify(`${title} ${sku}`)

  return data
}

/** Specimens: works out the collector size class from the dimensions, unless one is chosen (B1). */
export const setSpecimenSizeClass: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  if (!data) return data
  if ((data.form ?? originalDoc?.form) !== 'specimen') return data
  const chosen = data.specimen?.sizeClass ?? originalDoc?.specimen?.sizeClass
  const d = data.dimensions ?? originalDoc?.dimensions
  const worked = specimenSizeClass([d?.length, d?.width, d?.depth])
  if (chosen || !worked) return data
  return { ...data, specimen: { ...(originalDoc?.specimen ?? {}), ...(data.specimen ?? {}), sizeClass: worked } }
}

export const auditStatusChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  if (operation === 'update' && previousDoc?.status === doc.status) return doc
  // A stone just went live: queue saved-search alerts (spec 9.2), unless it is only coming back from a reservation
  if (doc.status === 'live' && previousDoc?.status !== 'reserved' && !doc.isSample) {
    await req.payload.jobs.queue({ task: 'savedSearchAlert', input: { stoneId: doc.id }, req })
  }
  await audit(req.payload, req, {
    summary:
      operation === 'create'
        ? `Stone ${doc.sku} created as ${doc.status}`
        : `Stone ${doc.sku}: ${previousDoc?.status} → ${doc.status}`,
    collectionSlug: 'stones',
    documentId: doc.id,
    field: 'status',
    before: operation === 'create' ? null : previousDoc?.status,
    after: doc.status,
  })
  return doc
}

/** Saving or deleting a stone refreshes cached pages within seconds (spec 12). */
export const revalidateStone: CollectionAfterChangeHook & CollectionAfterDeleteHook = ({ doc, context }) => {
  if (!context.disableRevalidate) {
    try {
      revalidateTag('stones', 'max')
      if (doc?.slug) revalidateTag(`stone_${doc.slug}`, 'max')
    } catch {
      // Outside a Next.js request (scripts): nothing cached to refresh
    }
  }
  return doc
}
