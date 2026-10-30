import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { STONE_CARD_SELECT, toStoneCardView, type StoneCardView } from '@/lib/views/stone'

import { parseFilters, toWhere } from './filters'
import { CARD_POPULATE } from './queries'

export type SearchResults = {
  q: string
  stones: StoneCardView[]
  stoneTotal: number
  gems: { name: string; slug: string; color: string }[]
  origins: { name: string; slug: string }[]
  sellers: { name: string; slug: string; verified: boolean }[]
}

/** Search across stones, gem types, origins and sellers (public data only). */
export const search = unstable_cache(
  async (raw: string): Promise<SearchResults> => {
    const q = raw.trim().slice(0, 80)
    if (q.length < 2) return { q, stones: [], stoneTotal: 0, gems: [], origins: [], sellers: [] }
    const payload = await getPayload({ config: configPromise })
    const [stones, gems, origins, sellers] = await Promise.all([
      payload.find({
        collection: 'stones',
        overrideAccess: false,
        depth: 1,
        limit: 12,
        sort: ['-rankScore', '-createdAt'],
        where: toWhere(parseFilters({ q, availability: 'all' })),
        select: STONE_CARD_SELECT,
        populate: CARD_POPULATE,
      }),
      payload.find({
        collection: 'gem-types',
        overrideAccess: false,
        depth: 0,
        limit: 6,
        where: { name: { like: q } },
        select: { name: true, slug: true, color: true },
      }),
      payload.find({
        collection: 'origins',
        overrideAccess: false,
        depth: 0,
        limit: 6,
        where: { name: { like: q } },
        select: { name: true, slug: true },
      }),
      payload.find({
        collection: 'seller-profiles',
        overrideAccess: false,
        depth: 0,
        limit: 6,
        where: { and: [{ shopName: { like: q } }, { isHouse: { not_equals: true } }] },
        select: { shopName: true, slug: true, verified: true },
      }),
    ])
    return {
      q,
      stones: stones.docs.map((d) => toStoneCardView(d as never)).filter((v): v is StoneCardView => v !== null),
      stoneTotal: stones.totalDocs,
      gems: gems.docs.map((g) => ({ name: g.name, slug: g.slug, color: g.color })),
      origins: origins.docs.map((o) => ({ name: o.name, slug: o.slug })),
      sellers: sellers.docs.map((s) => ({ name: s.shopName, slug: s.slug, verified: Boolean(s.verified) })),
    }
  },
  ['search'],
  { tags: ['stones', 'gem-types', 'origins'], revalidate: 300 },
)
