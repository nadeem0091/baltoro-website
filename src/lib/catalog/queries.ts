import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { expandGemSlugs } from '@/domain/gem-tree'
import { STONE_CARD_SELECT, toStoneCardView, type StoneCardView } from '@/lib/views/stone'

import { getColorCounts, getColorTree } from './color-tree'
import { getGemCounts, getGemTree } from './gem-tree'

import { PAGE_SIZE, SORTS, toQueryString, toWhere, type CatalogFilters } from './filters'
import { expandOriginSlugs, getOriginLinks } from './origin-tree'

export const CARD_POPULATE = {
  'gem-types': { name: true, slug: true, urlGem: true, color: true },
  shapes: { name: true, artShape: true },
  'color-families': { slug: true },
  origins: { name: true, slug: true },
  treatments: { name: true, isNone: true },
  'seller-profiles': { shopName: true, slug: true, isHouse: true, verified: true },
  media: { url: true, alt: true, width: true, height: true },
} as const

export type CatalogPage = { stones: StoneCardView[]; total: number; shown: number }

/**
 * One page of the collection, cumulative ("load more": page N shows 1…N).
 * Runs as an anonymous visitor so access rules apply.
 */
export const getCatalogPage = unstable_cache(
  async (filters: CatalogFilters): Promise<CatalogPage> => {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'stones',
      overrideAccess: false,
      depth: 1,
      limit: PAGE_SIZE * filters.page,
      page: 1,
      sort: [...SORTS[filters.sort].sort],
      // A gem includes its types: Quartz shows Amethyst and Rose quartz too (Update 02+03 B3)
      // …and a country or region includes the places inside it (Update 02+03 D)
      where: toWhere({
        ...filters,
        gem: expandGemSlugs(await getGemTree(), filters.gem),
        origin: expandOriginSlugs(await getOriginLinks(), filters.origin),
      }),
      select: { ...STONE_CARD_SELECT, sku: true },
      populate: CARD_POPULATE,
    })
    const stones = result.docs.map((d) => toStoneCardView(d as never)).filter((v): v is StoneCardView => v !== null)
    return { stones, total: result.totalDocs, shown: stones.length }
  },
  ['catalog-page'],
  { tags: ['stones'], revalidate: 300 },
)

export type FacetOptions = {
  /** Approved gems and types with live stones (count includes their types), tree order */
  gems: { slug: string; name: string; color: string; parent: string | null; menuGem: boolean; count: number }[]
  colors: { slug: string; name: string; hex: string; hex2: string | null; count: number }[]
  /** Shades with live stones */
  shades: { slug: string; name: string; hex: string; hex2: string | null; family: string; count: number }[]
  /** Counts are stones on sale (E6); an origin's count includes the places inside it */
  shapes: { slug: string; name: string; count: number }[]
  origins: { slug: string; name: string; count: number }[]
  treatments: { slug: string; name: string; isNone: boolean; count: number }[]
  sellers: { slug: string; name: string }[]
  countries: string[]
}

export const getFacetOptions = unstable_cache(
  async (): Promise<FacetOptions> => {
    const payload = await getPayload({ config: configPromise })
    const list = async <T>(collection: 'gem-types' | 'shapes' | 'origins' | 'treatments', select: object) =>
      (await payload.find({ collection, overrideAccess: false, depth: 0, limit: 100, sort: 'order', select })).docs as T[]
    const tree = await getGemTree()
    const counts = await getGemCounts(tree)
    const [colorTree, colorCounts] = await Promise.all([getColorTree(), getColorCounts()])
    const gems = tree.nodes
      .filter((n) => (counts.get(n.id) ?? 0) > 0)
      .map((n) => ({
        slug: n.slug,
        name: n.name,
        color: n.color,
        parent: n.parentId !== null ? (tree.byId.get(n.parentId)?.slug ?? null) : null,
        menuGem: n.menuGem,
        count: counts.get(n.id) ?? 0,
      }))
    const [shapes, origins, treatments, sellers, stones] = await Promise.all([
      list<{ id: number; slug: string; name: string }>('shapes', { slug: true, name: true }),
      list<{ id: number; slug: string; name: string }>('origins', { slug: true, name: true }),
      list<{ id: number; slug: string; name: string; isNone: boolean }>('treatments', { slug: true, name: true, isNone: true }),
      payload.find({
        collection: 'seller-profiles',
        overrideAccess: false,
        depth: 0,
        limit: 200,
        sort: 'shopName',
        where: { isHouse: { not_equals: true } },
        select: { slug: true, shopName: true },
      }),
      payload.find({
        collection: 'stones',
        overrideAccess: false,
        depth: 0,
        limit: 2000,
        select: { shipsFrom: true, status: true, shape: true, origin: true, treatment: true },
      }),
    ])
    // How many stones on sale each shape, origin and treatment has (E6)
    const rel = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number }).id : (v as number | null | undefined)) ?? null
    const tally = (key: 'shape' | 'origin' | 'treatment') => {
      const m = new Map<number, number>()
      for (const st of stones.docs) {
        if (st.status !== 'live' && st.status !== 'reserved') continue
        const id = rel(st[key])
        if (id) m.set(id, (m.get(id) ?? 0) + 1)
      }
      return m
    }
    const [shapeCount, originOwn, treatmentCount] = [tally('shape'), tally('origin'), tally('treatment')]
    const links = await getOriginLinks()
    const originCount = (slug: string) =>
      expandOriginSlugs(links, [slug]).reduce((n, s) => n + (originOwn.get(links.find((l) => l.slug === s)?.id ?? -1) ?? 0), 0)
    const countries = [
      ...new Set(stones.docs.map((s) => s.shipsFrom?.country?.trim()).filter((c): c is string => Boolean(c))),
    ].sort()
    return {
      gems,
      colors: colorTree.families.map((c) => ({ slug: c.slug, name: c.name, hex: c.hex, hex2: c.hex2, count: colorCounts.families[c.slug] ?? 0 })),
      shades: colorTree.shades
        .filter((s) => (colorCounts.shades[s.slug] ?? 0) > 0)
        .map((s) => ({ slug: s.slug, name: s.name, hex: s.hex, hex2: s.hex2, family: s.family, count: colorCounts.shades[s.slug] ?? 0 })),
      shapes: shapes.map((x) => ({ slug: x.slug, name: x.name, count: shapeCount.get(x.id) ?? 0 })),
      origins: origins.map((o) => ({ slug: o.slug, name: o.name, count: originCount(o.slug) })),
      treatments: treatments.map((t) => ({ slug: t.slug, name: t.name, isNone: Boolean(t.isNone), count: treatmentCount.get(t.id) ?? 0 })),
      sellers: sellers.docs.map((s) => ({ slug: s.slug, name: s.shopName })),
      countries,
    }
  },
  ['facet-options'],
  { tags: ['stones', 'gem-types', 'shapes', 'origins', 'treatments', 'color-families', 'color-shades'], revalidate: 3600 },
)

export { toQueryString }
