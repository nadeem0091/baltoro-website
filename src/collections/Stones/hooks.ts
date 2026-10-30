import type { CollectionAfterChangeHook, CollectionBeforeValidateHook, PayloadRequest } from 'payload'
import { APIError } from 'payload'

import { isStaffUser } from '@/access'
import { audit } from '@/lib/audit'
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

async function nameOf(req: PayloadRequest, collection: 'gem-types' | 'shapes', id: Rel) {
  const key = relId(id)
  if (!key) return null
  const doc = await req.payload.findByID({ collection, id: key, depth: 0, req, overrideAccess: true })
  return doc?.name ?? null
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
      return [ct, s.shape, s.gem].filter(Boolean).join(' ')
    case 'cabochon':
      return [ct, s.gem, 'Cabochon'].filter(Boolean).join(' ')
    case 'parcel':
      return `Parcel of ${s.pieces ?? ''} ${s.gem}`.replace(/\s+/g, ' ').trim() + (ct ? `, ${ct}` : '')
    case 'bead':
      return `${s.gem} Beads` + (ct ? `, ${ct}` : g ? `, ${g}` : '')
    default: {
      const form = STONE_FORMS.find((f) => f.value === s.form)?.label ?? ''
      return `${s.gem} ${form}`.trim() + (g ? `, ${g}` : ct ? `, ${ct}` : '')
    }
  }
}

export const prepareStone: CollectionBeforeValidateHook = async ({ data, originalDoc, operation, req }) => {
  if (!data) return data
  const merged = { ...(originalDoc ?? {}), ...data }
  const staff = isStaffUser(req.user)

  if (merged.nature === 'imitation') {
    throw new APIError('Imitations cannot be listed on BALTORO.', 400, null, true)
  }

  // Sellers can only list under their own shop, and new listings go to review.
  if (!staff && req.user?.collection === 'users') {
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
  if (sellerId) {
    const profile = await req.payload.findByID({
      collection: 'seller-profiles',
      id: sellerId,
      depth: 0,
      overrideAccess: true,
      req,
    })
    data.sellerUser = relId(profile?.user as Rel)
  }

  const gem = await nameOf(req, 'gem-types', merged.gemType)

  if (operation === 'create' && !merged.sku) {
    const code = (gem ?? 'GM').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'GM'
    const { totalDocs } = await req.payload.count({ collection: 'stones', overrideAccess: true, req })
    data.sku = `BAL-${code}-${String(totalDocs + 1).padStart(5, '0')}`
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

export const auditStatusChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  if (operation === 'update' && previousDoc?.status === doc.status) return doc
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
