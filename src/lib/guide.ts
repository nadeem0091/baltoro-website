import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import frame from '@/components/maps/world-frame.json'
import { descendantsOf } from '@/domain/gem-tree'
import { gbPosition, project, validLat, validLng } from '@/domain/geo'
import {
  collectCites,
  effectiveVisibility,
  numberSources,
  summarizeSales,
  type Confidence,
  type MarketSummary,
  type PriceUnit,
  type PriceVisibility,
  type QualityTier,
  type SizeBand,
  type TreatmentState,
} from '@/domain/guide'
import { getColorTree, swatchCss } from '@/lib/catalog/color-tree'
import { getGemTree } from '@/lib/catalog/gem-tree'
import type { MapPoint, OriginKind } from '@/lib/origin-view'
import type { GemGuide, GemType, Origin } from '@/payload-types'

/**
 * Gem Guide views (Update 02+03 F). Safe-view mappers: only fields meant for the page are
 * picked. Price rows come only from a read the viewer is allowed (the collection's field
 * access strips them when the price guide is Hidden or Trade only), never from raw docs.
 */

export type GuideIndexItem = {
  name: string
  slug: string
  color: string
  family: string | null
  mohs: string | null
  birthstone: string | null
  foundInPakistan: boolean
  status: 'draft' | 'review' | 'published'
}

export type GuidePriceRow = {
  type: string | null
  origin: string | null
  tier: QualityTier
  sizeBand: SizeBand
  treatment: TreatmentState
  low: number
  high: number
  currency: string
  unit: PriceUnit
  market: 'retail' | 'wholesale'
  asOf: string
  confidence: Confidence
  note: string | null
  cite: string | null
}

export type GuideView = {
  id: number
  name: string
  slug: string
  status: GuideIndexItem['status']
  summary: string | null
  gem: { slug: string; urlGem: string; color: string; urduName: string | null }
  lastReviewed: string | null
  glance: {
    family: string | null
    colorRange: string | null
    hardness: string | null
    birthstone: string | null
    anniversary: string | null
    mainOrigins: string | null
    priceOverview: string | null
    durability: string | null
    pakistan: 'yes' | 'no' | 'unconfirmed'
    pakistanNote: string | null
    cite: string | null
  }
  about: string | null
  colorNotes: string | null
  aboutCite: string | null
  properties: { label: string; value: string }[]
  propertiesCite: string | null
  types: { name: string; href: string | null; color: string; description: string | null; colors: string | null; tellApart: string | null; rarity: string | null; cite: string | null }[]
  colorStrip: { name: string; css: string; href: string }[]
  localitiesIntro: string | null
  localities: {
    country: string
    region: string | null
    locality: string | null
    produces: string | null
    activity: 'active' | 'sporadic' | 'historic' | 'unknown'
    reputation: string | null
    pakistan: boolean
    gb: boolean
    href: string | null
    cite: string | null
  }[]
  mapPoints: MapPoint[]
  priceFactors: string | null
  priceVisibility: PriceVisibility
  prices: GuidePriceRow[] | null
  treatmentsIntro: string | null
  treatments: { treatment: string; prevalence: 'common' | 'occasional' | 'rare' | 'unknown'; stability: string | null; detection: string | null; valueEffect: string | null; care: string | null; cite: string | null }[]
  imitations: { name: string; kind: 'synthetic' | 'simulant' | 'lookalike'; howToTell: string | null; cite: string | null }[]
  quality: string | null
  qualityCite: string | null
  care: string | null
  careCite: string | null
  folklore: string | null
  folkloreCite: string | null
  faq: { question: string; answer: string; cite: string | null }[]
  sources: { key: string; n: number; title: string; publisher: string | null; url: string | null; accessed: string | null; published: string | null }[]
}

const s = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null)
const rel = <T>(v: unknown): T | null => (v && typeof v === 'object' ? (v as T) : null)
const relId = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : ((v as number | null | undefined) ?? null))

const PROPERTY_LABELS: [keyof NonNullable<GemGuide['properties']>, string][] = [
  ['formula', 'Chemical formula'],
  ['crystalSystem', 'Crystal system'],
  ['hardness', 'Hardness (Mohs)'],
  ['toughness', 'Toughness'],
  ['refractiveIndex', 'Refractive index'],
  ['birefringence', 'Birefringence'],
  ['specificGravity', 'Specific gravity'],
  ['luster', 'Luster'],
  ['cleavage', 'Cleavage'],
  ['fracture', 'Fracture'],
  ['pleochroism', 'Pleochroism'],
  ['fluorescence', 'Fluorescence'],
  ['phenomena', 'Phenomena'],
]

/** Every guide, staff view, for the index, search and sitemap (published ones are filtered by callers). */
export const getGuideIndex = unstable_cache(
  async (): Promise<GuideIndexItem[]> => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'gem-guides',
      depth: 1,
      limit: 1000,
      pagination: false,
      sort: 'title',
      overrideAccess: true,
      select: { title: true, slug: true, status: true, gem: true, glance: true },
      populate: { 'gem-types': { color: true, foundInPakistan: true, mohs: true, birthstone: true } },
    })
    return res.docs.map((d) => {
      const gem = rel<GemType>(d.gem)
      return {
        name: d.title,
        slug: d.slug ?? '',
        color: gem?.color ?? '#9FD8DF',
        family: s(d.glance?.family),
        mohs: s(d.glance?.hardness) ?? s(gem?.mohs),
        birthstone: s(d.glance?.birthstone) ?? s(gem?.birthstone),
        foundInPakistan: d.glance?.pakistan === 'yes' || Boolean(gem?.foundInPakistan),
        status: d.status,
      }
    })
  },
  ['guide-index'],
  { tags: ['gem-guides', 'gem-types'], revalidate: 3600 },
)

/** The global visibility of the price guide (Marketplace Settings → Gem Guide). */
export const getGuideSettings = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const g = await payload.findGlobal({ slug: 'marketplace-settings', depth: 0, overrideAccess: true })
    return { visibility: (g.guidePriceVisibility ?? 'hidden') as PriceVisibility, minDeals: g.marketDataMinDeals ?? 10 }
  },
  ['guide-settings'],
  { tags: ['global_marketplace-settings'] },
)

async function readGuideDoc(slug: string, asStaff: boolean): Promise<GemGuide | null> {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'gem-guides',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    // The public read: drafts are invisible and the price rows follow their visibility
    overrideAccess: asStaff,
    populate: {
      'gem-types': { name: true, slug: true, urlGem: true, color: true, urduName: true, colors: true, status: true },
      origins: { name: true, slug: true, kind: true, lat: true, lng: true, country: true, region: true, status: true },
    },
  })
  return (res.docs[0] as GemGuide | undefined) ?? null
}

/** Stones on sale of this gem (and its types) per origin id, for the map. */
async function stonesByOrigin(gemIds: number[]): Promise<Map<number, number>> {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'stones',
    overrideAccess: false,
    depth: 0,
    limit: 20000,
    pagination: false,
    where: { and: [{ status: { in: ['live', 'reserved'] } }, { gemType: { in: gemIds } }] },
    select: { origin: true },
  })
  const out = new Map<number, number>()
  for (const st of res.docs) {
    const o = relId(st.origin)
    if (o) out.set(o, (out.get(o) ?? 0) + 1)
  }
  return out
}

function point(o: Origin, count: number, gem: { name: string; slug: string }, staff = false): MapPoint | null {
  if ((o.status === 'pending' && !staff) || !validLat(o.lat) || !validLng(o.lng)) return null
  const { x, y } = project(frame, o.lng as number, o.lat as number)
  return {
    slug: o.slug as string,
    name: o.name,
    kind: (o.kind ?? 'locality') as OriginKind,
    country: o.country ?? null,
    region: o.region ?? null,
    lat: o.lat as number,
    lng: o.lng as number,
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
    gb: gbPosition(o.lng as number, o.lat as number),
    count,
    gems: [gem],
  }
}

/** Map a guide document to what its page may show. */
async function toGuideView(d: GemGuide, staff = false): Promise<GuideView> {
  const gem = rel<GemType>(d.gem)
  const [tree, colors, settings] = await Promise.all([getGemTree(), getColorTree(), getGuideSettings()])
  const node = gem ? tree.byId.get(gem.id) : undefined
  const subtree = node ? [node, ...descendantsOf(tree, node)] : []
  const gemIds = subtree.map((n) => n.id)

  // Localities, linked to approved places only; plus places stones of this gem come from
  const counts = gemIds.length ? await stonesByOrigin(gemIds) : new Map<number, number>()
  const gemRef = { name: d.title, slug: gem?.slug ?? d.slug ?? '' }
  const points = new Map<string, MapPoint>()
  const localities = (d.localities ?? []).map((l) => {
    const o = rel<Origin>(l.origin)
    const approved = o && (o.status !== 'pending' || staff) ? o : null
    if (approved) {
      const p = point(approved, counts.get(approved.id) ?? 0, gemRef, staff)
      if (p) points.set(p.slug, p)
    }
    const country = l.country.trim()
    const region = s(l.region)
    return {
      country,
      region,
      locality: s(l.locality),
      produces: s(l.produces),
      activity: (l.activity ?? 'unknown') as GuideView['localities'][number]['activity'],
      reputation: s(l.reputation),
      pakistan: country === 'Pakistan',
      gb: region === 'Gilgit-Baltistan',
      href: approved?.slug && approved.status !== 'pending' ? `/origin/${approved.slug}` : null,
      cite: s(l.cite),
    }
  })
  if (counts.size) {
    const payload = await getPayload({ config: configPromise })
    const linked = new Set((d.localities ?? []).map((l) => relId(l.origin)))
    const missing = [...counts.keys()].filter((id) => !linked.has(id))
    if (missing.length) {
      const extra = await payload.find({ collection: 'origins', where: { id: { in: missing } }, overrideAccess: false, depth: 0, limit: 500, pagination: false })
      for (const o of extra.docs as Origin[]) {
        const p = point(o, counts.get(o.id) ?? 0, gemRef)
        if (p && !points.has(p.slug)) points.set(p.slug, p)
      }
    }
  }

  // Color range: the gem's color families, then the researched shades seen in it (Part C)
  const familyIds = new Set((gem?.colors ?? []).map(relId))
  const shades = colors.shades.filter((sh) => sh.gemIds.some((id) => gemIds.includes(id)) && !sh.labOnly)
  // Shades alone when there are enough to show a range; otherwise the families too
  const shadeSwatches = shades.map((sh) => ({ name: sh.name, css: swatchCss(sh.hex, sh.hex2), href: `/color/${sh.family}?shade=${sh.slug}` }))
  const familySwatches = colors.families.filter((f) => familyIds.has(f.id)).map((f) => ({ name: f.name, css: swatchCss(f.hex, f.hex2), href: `/color/${f.slug}` }))
  const colorStrip = shadeSwatches.length >= 3 ? shadeSwatches : [...familySwatches, ...shadeSwatches]

  const visibility = effectiveVisibility(d.priceVisibility, settings.visibility)
  const prices = Array.isArray(d.prices)
    ? d.prices.map((p) => ({
        type: s(p.type),
        origin: s(p.origin),
        tier: p.tier as QualityTier,
        sizeBand: (p.sizeBand ?? 'any') as SizeBand,
        treatment: (p.treatment ?? 'either') as TreatmentState,
        low: p.low,
        high: p.high,
        currency: p.currency || 'USD',
        unit: (p.unit ?? 'carat') as PriceUnit,
        market: (p.market ?? 'retail') as 'retail' | 'wholesale',
        asOf: p.asOf,
        confidence: (p.confidence ?? 'low') as Confidence,
        note: s(p.note),
        cite: s(p.cite),
      }))
    : null

  const view: Omit<GuideView, 'sources'> = {
    id: d.id,
    name: d.title,
    slug: d.slug ?? '',
    status: d.status,
    summary: s(d.summary),
    gem: { slug: gem?.slug ?? d.slug ?? '', urlGem: gem?.urlGem || gem?.slug || d.slug || '', color: gem?.color ?? '#9FD8DF', urduName: s(gem?.urduName) },
    lastReviewed: d.status === 'published' ? (d.lastReviewed ?? null) : null,
    glance: {
      family: s(d.glance?.family),
      colorRange: s(d.glance?.colorRange),
      hardness: s(d.glance?.hardness),
      birthstone: s(d.glance?.birthstone),
      anniversary: s(d.glance?.anniversary),
      mainOrigins: s(d.glance?.mainOrigins),
      priceOverview: s(d.glance?.priceOverview),
      durability: s(d.glance?.durability),
      pakistan: (d.glance?.pakistan ?? 'unconfirmed') as GuideView['glance']['pakistan'],
      pakistanNote: s(d.glance?.pakistanNote),
      cite: s(d.glance?.cite),
    },
    about: s(d.about),
    colorNotes: s(d.colorNotes),
    aboutCite: s(d.aboutCite),
    properties: PROPERTY_LABELS.map(([k, label]) => ({ label, value: s(d.properties?.[k] as string | null | undefined) ?? '' })).filter((p) => p.value),
    propertiesCite: s(d.properties?.cite),
    types: (d.types ?? []).map((t) => {
      const tg = rel<GemType>(t.gemType)
      const approved = tg && tg.status !== 'pending' ? tg : null
      return {
        name: t.name,
        href: approved?.slug ? `/gems/${approved.slug}` : null,
        color: approved?.color ?? (t.color && /^#[0-9a-fA-F]{6}$/.test(t.color) ? t.color : null) ?? gem?.color ?? '#9FD8DF',
        description: s(t.description),
        colors: s(t.colors),
        tellApart: s(t.tellApart),
        rarity: s(t.rarity),
        cite: s(t.cite),
      }
    }),
    colorStrip,
    localitiesIntro: s(d.localitiesIntro),
    localities,
    mapPoints: [...points.values()],
    priceFactors: s(d.priceFactors),
    priceVisibility: visibility,
    prices,
    treatmentsIntro: s(d.treatmentsIntro),
    treatments: (d.treatments ?? []).map((t) => ({
      treatment: t.treatment,
      prevalence: (t.prevalence ?? 'unknown') as GuideView['treatments'][number]['prevalence'],
      stability: s(t.stability),
      detection: s(t.detection),
      valueEffect: s(t.valueEffect),
      care: s(t.care),
      cite: s(t.cite),
    })),
    imitations: (d.imitations ?? []).map((m) => ({ name: m.name, kind: m.kind as GuideView['imitations'][number]['kind'], howToTell: s(m.howToTell), cite: s(m.cite) })),
    quality: s(d.quality),
    qualityCite: s(d.qualityCite),
    care: s(d.care),
    careCite: s(d.careCite),
    folklore: s(d.folklore),
    folkloreCite: s(d.folkloreCite),
    faq: (d.faq ?? []).map((f) => ({ question: f.question, answer: f.answer, cite: s(f.cite) })),
  }

  // Footnote numbers follow the order sources are first cited down the page
  const keys = (d.sources ?? []).map((x) => x.key.trim().toLowerCase())
  const order = numberSources(collectCites(view as Record<string, unknown>), keys)
  const sources = (d.sources ?? [])
    .map((x) => ({
      key: x.key.trim().toLowerCase(),
      n: order.get(x.key.trim().toLowerCase()) ?? 0,
      title: x.title,
      publisher: s(x.publisher),
      url: x.url && /^https?:\/\//.test(x.url) ? x.url : null,
      accessed: x.accessed ?? null,
      published: s(x.published),
    }))
    .sort((a, b) => a.n - b.n)
  return { ...view, sources }
}

/** A published guide, as the public sees it (cached). */
export const getPublishedGuide = unstable_cache(
  async (slug: string): Promise<GuideView | null> => {
    const d = await readGuideDoc(slug, false)
    return d && d.status === 'published' ? toGuideView(d) : null
  },
  ['guide-page'],
  { tags: ['gem-guides', 'gem-types', 'origins', 'color-shades', 'color-families', 'global_marketplace-settings', 'stones'], revalidate: 3600 },
)

/** Any guide, for the staff preview (never cached, prices included). */
export async function getGuideForStaff(slug: string): Promise<GuideView | null> {
  const d = await readGuideDoc(slug, true)
  return d ? toGuideView(d, true) : null
}

/**
 * The price rows for one viewer, read with their own permissions (trade members, when the
 * price guide is "Trade members only"). Used by the uncached /next/guide-prices route.
 */
export async function getGuidePricesFor(slug: string, user: { id: number; collection: 'users' } & Record<string, unknown>): Promise<GuidePriceRow[] | null> {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'gem-guides',
    where: { and: [{ slug: { equals: slug } }, { status: { equals: 'published' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: false,
    user: user as never,
    select: { prices: true, priceVisibility: true },
  })
  const d = res.docs[0] as GemGuide | undefined
  if (!d || !Array.isArray(d.prices)) return null
  return d.prices.map((p) => ({
    type: s(p.type),
    origin: s(p.origin),
    tier: p.tier as QualityTier,
    sizeBand: (p.sizeBand ?? 'any') as SizeBand,
    treatment: (p.treatment ?? 'either') as TreatmentState,
    low: p.low,
    high: p.high,
    currency: p.currency || 'USD',
    unit: (p.unit ?? 'carat') as PriceUnit,
    market: (p.market ?? 'retail') as 'retail' | 'wholesale',
    asOf: p.asOf,
    confidence: (p.confidence ?? 'low') as Confidence,
    note: s(p.note),
    cite: s(p.cite),
  }))
}

/**
 * BALTORO market data (F2): median and range per carat of completed deals for this gem and its
 * types, in USD. Aggregated only: nothing is returned below the deal threshold.
 */
export const getMarketData = unstable_cache(
  async (gemSlug: string): Promise<MarketSummary | null> => {
    const payload = await getPayload({ config: configPromise })
    const tree = await getGemTree()
    const node = tree.bySlug.get(gemSlug)
    if (!node) return null
    const ids = new Set([node, ...descendantsOf(tree, node)].map((n) => n.id))
    const { minDeals } = await getGuideSettings()
    const deals = await payload.find({
      collection: 'deals',
      where: { status: { equals: 'completed' } },
      depth: 2,
      limit: 20000,
      pagination: false,
      overrideAccess: true,
      select: { currency: true, items: true },
      populate: { stones: { carats: true, gemType: true } },
    })
    const sales = deals.docs.flatMap((dl) =>
      (dl.items ?? []).flatMap((it) => {
        const st = rel<{ carats?: number | null; gemType?: unknown }>(it.stone)
        const g = relId(st?.gemType)
        if (!st || !g || !ids.has(g) || !st.carats || (it.quantity ?? 1) !== 1) return []
        return [{ totalMinor: it.lineTotal ?? 0, carats: st.carats, currency: dl.currency }]
      }),
    )
    return summarizeSales(sales, minDeals)
  },
  ['guide-market-data'],
  { tags: ['deals', 'global_marketplace-settings', 'gem-types'], revalidate: 3600 },
)
