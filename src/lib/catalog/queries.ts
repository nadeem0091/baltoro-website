import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { STONE_CARD_SELECT, toStoneCardView, type StoneCardView } from '@/lib/views/stone'

import { PAGE_SIZE, SORTS, toQueryString, toWhere, type CatalogFilters } from './filters'

export const CARD_POPULATE = {
  'gem-types': { name: true, slug: true, color: true },
  shapes: { name: true, artShape: true },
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
      where: toWhere(filters),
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
  gems: { slug: string; name: string; color: string }[]
  shapes: { slug: string; name: string }[]
  origins: { slug: string; name: string }[]
  treatments: { slug: string; name: string; isNone: boolean }[]
  sellers: { slug: string; name: string }[]
  countries: string[]
}

export const getFacetOptions = unstable_cache(
  async (): Promise<FacetOptions> => {
    const payload = await getPayload({ config: configPromise })
    const list = async <T>(collection: 'gem-types' | 'shapes' | 'origins' | 'treatments', select: object) =>
      (await payload.find({ collection, overrideAccess: false, depth: 0, limit: 100, sort: 'order', select })).docs as T[]
    const [gems, shapes, origins, treatments, sellers, stones] = await Promise.all([
      list<{ slug: string; name: string; color: string }>('gem-types', { slug: true, name: true, color: true }),
      list<{ slug: string; name: string }>('shapes', { slug: true, name: true }),
      list<{ slug: string; name: string }>('origins', { slug: true, name: true }),
      list<{ slug: string; name: string; isNone: boolean }>('treatments', { slug: true, name: true, isNone: true }),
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
        select: { shipsFrom: true },
      }),
    ])
    const countries = [
      ...new Set(stones.docs.map((s) => s.shipsFrom?.country?.trim()).filter((c): c is string => Boolean(c))),
    ].sort()
    return {
      gems,
      shapes,
      origins,
      treatments: treatments.map((t) => ({ ...t, isNone: Boolean(t.isNone) })),
      sellers: sellers.docs.map((s) => ({ slug: s.slug, name: s.shopName })),
      countries,
    }
  },
  ['facet-options'],
  { tags: ['stones', 'gem-types', 'shapes', 'origins', 'treatments'], revalidate: 3600 },
)

export { toQueryString }
