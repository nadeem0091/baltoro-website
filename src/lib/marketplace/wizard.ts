import 'server-only'

import type { Payload } from 'payload'

import type { WizardInitial, WizardOptions } from '@/components/selling/ListingWizard'
import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { fromMinor } from '@/domain/money'
import type { GemType, Media, Origin, SellerProfile, Stone } from '@/payload-types'

/** Choices for the listing wizard come from the collections the Owner manages (never hard-coded). */
/**
 * Origins as "Hunza, Gilgit-Baltistan" so places with the same name stay apart, plus the
 * places this seller added that are still waiting for approval (Update 02+03 D).
 */
async function originOptions(payload: Payload, approved: Origin[], profile: SellerProfile) {
  const userId = typeof profile.user === 'object' ? profile.user?.id : profile.user
  const mine = userId
    ? (
        await payload.find({
          collection: 'origins',
          depth: 0,
          limit: 200,
          pagination: false,
          overrideAccess: true,
          where: { and: [{ status: { equals: 'pending' } }, { suggestedBy: { equals: userId } }] },
          select: { name: true, kind: true, country: true, region: true },
        })
      ).docs
    : []
  const label = (o: Pick<Origin, 'name' | 'kind' | 'country' | 'region'>) =>
    o.kind === 'country' ? o.name : [o.name, o.kind === 'locality' ? (o.region ?? o.country) : o.country].filter(Boolean).join(', ')
  return [
    ...approved.map((o) => ({ id: o.id, name: label(o), sort: `${o.country ?? ''} ${o.region ?? ''} ${o.kind === 'country' ? '' : o.name}` })),
    ...mine.map((o) => ({ id: o.id, name: `${label(o as Origin)} (waiting for approval)`, sort: `~${o.name}` })),
  ]
    .sort((a, b) => a.sort.localeCompare(b.sort))
    .map(({ id, name }) => ({ id, name }))
}

export async function wizardOptions(payload: Payload, profile: SellerProfile): Promise<WizardOptions> {
  const list = (collection: 'gem-types' | 'treatments' | 'shapes' | 'origins') =>
    payload.find({ collection, depth: 0, limit: 2000, sort: 'order', overrideAccess: false, pagination: false })
  const [gems, treatments, shapes, origins, settings, tiers, families, shades] = await Promise.all([
    list('gem-types'),
    list('treatments'),
    list('shapes'),
    list('origins'),
    payload.findGlobal({ slug: 'marketplace-settings', depth: 0, overrideAccess: true }),
    payload.find({ collection: 'trade-tiers', depth: 0, limit: 20, sort: 'rank', overrideAccess: false, pagination: false }),
    payload.find({ collection: 'color-families', depth: 0, limit: 200, sort: 'order', overrideAccess: false, pagination: false }),
    payload.find({ collection: 'color-shades', depth: 0, limit: 1000, sort: 'order', overrideAccess: false, pagination: false }),
  ])
  return {
    gems: gems.docs.map((d) => {
      const g = d as GemType
      return {
        id: g.id,
        name: g.name,
        color: g.color,
        parentId: typeof g.parent === 'object' ? (g.parent?.id ?? null) : (g.parent ?? null),
        menuGem: Boolean(g.menuGem),
        aliases: g.aliases ?? [],
        colorIds: (g.colors ?? []).map((c) => (typeof c === 'object' ? c.id : c)),
      }
    }),
    treatments: treatments.docs.map((x) => ({ id: x.id, name: (x as { name: string }).name, isNone: Boolean((x as { isNone?: boolean }).isNone) })),
    shapes: shapes.docs.map((s) => ({ id: s.id, name: (s as { name: string }).name })),
    origins: await originOptions(payload, origins.docs as Origin[], profile),
    forms: STONE_FORMS.map((f) => ({ value: f.value, label: f.label })),
    colors: families.docs.map((c) => ({ id: c.id, name: c.name, slug: c.slug as string, hex: c.hex })),
    // Lab-only terms are never offered to sellers: staff set them from the lab report
    shades: shades.docs
      .filter((s) => !s.labOnly)
      .map((s) => ({
        id: s.id,
        name: s.name,
        familyId: typeof s.family === 'object' ? s.family.id : s.family,
        gemIds: (s.gems ?? []).map((g) => (typeof g === 'object' ? g.id : g)),
      })),
    minPhotos: settings.minPhotos ?? 3,
    tiers: tiers.docs.map((t) => ({ id: t.id, name: t.name })),
    trusted: profile.level === 'trusted',
    allowLabCreated: Boolean(settings.allowLabCreated) && !settings.naturalOnly,
  }
}

const rel = (v: unknown) => (v && typeof v === 'object' ? String((v as { id: number }).id) : v ? String(v) : '')
const str = (n: number | null | undefined) => (typeof n === 'number' ? String(n) : '')
const money = (n: number | null | undefined) => (typeof n === 'number' ? String(fromMinor(n)) : '')
const media = (list: Stone['images']) =>
  (list ?? [])
    .map((m) => (m && typeof m === 'object' ? (m as Media) : null))
    .filter((m): m is Media => Boolean(m?.url))
    .map((m) => ({ id: m.id, url: m.url! }))

export function wizardInitial(s: Stone | null): WizardInitial {
  if (!s) return { id: null, status: null, images: [], videos: [], values: {}, tradePrices: {} }
  return {
    id: s.id,
    status: s.status,
    images: media(s.images),
    // The seller's own trade terms (theirs to see and edit)
    tradePrices: Object.fromEntries((s.trade?.prices ?? []).map((p) => [String(rel(p.tier)), money(p.price)])),
    videos: media(s.videos as Stone['images']),
    values: {
      gemType: rel(s.gemType),
      variety: s.variety ?? '',
      form: s.form,
      shape: rel(s.shape),
      colorName: s.colorName ?? '',
      family: rel(s.family),
      shade: rel(s.shade),
      secondaryHue: s.secondaryHue ?? '',
      tone: s.tone ?? '',
      saturation: s.saturation ?? '',
      distribution: s.distribution ?? '',
      ccDaylight: s.colorChange?.daylight ?? '',
      ccIncandescent: s.colorChange?.incandescent ?? '',
      phenomena: s.phenomena ?? [],
      clarity: s.clarity ?? '',
      carats: str(s.carats),
      grams: str(s.grams),
      length: str(s.dimensions?.length),
      width: str(s.dimensions?.width),
      depth: str(s.dimensions?.depth),
      pieces: str(s.pieces),
      specimenMatrix: s.specimen?.matrix ?? '',
      specimenAssociated: (s.specimen?.associated ?? []).join(', '),
      nature: s.nature === 'lab-created' ? 'lab-created' : 'natural',
      treatment: rel(s.treatment),
      treatmentNotes: s.treatmentNotes ?? '',
      origin: rel(s.origin),
      originCountry: s.originCountry ?? '',
      currency: s.currency,
      pricingUnit: s.pricingUnit,
      price: money(s.price),
      priceOnRequest: Boolean(s.priceOnRequest),
      acceptOffers: Boolean(s.acceptOffers),
      minimumOffer: money(s.minimumOffer),
      shortDescription: s.shortDescription ?? '',
      shipsFromCity: s.shipsFrom?.city ?? '',
      shipsFromCountry: s.shipsFrom?.country ?? '',
      tradeOnly: Boolean(s.trade?.tradeOnly),
      moq: str(s.trade?.moq),
    },
  }
}
