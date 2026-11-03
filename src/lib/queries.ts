import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

import { STONE_CARD_SELECT, toStoneCardView, type StoneCardView } from './views/stone'

/**
 * Public data access for pages. Queries run as an anonymous visitor
 * (overrideAccess: false, no user), so Payload's access rules apply on top
 * of the safe views.
 */

export const getStoneCards = unstable_cache(
  async ({
    limit = 12,
    where,
    includeSold = false,
  }: { limit?: number; where?: Where; includeSold?: boolean } = {}): Promise<StoneCardView[]> => {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'stones',
      overrideAccess: false,
      depth: 1,
      limit,
      sort: '-createdAt',
      where: {
        and: [
          { status: { in: includeSold ? ['live', 'reserved', 'sold'] : ['live', 'reserved'] } },
          ...(where ? [where] : []),
        ],
      },
      select: STONE_CARD_SELECT,
      populate: {
        'gem-types': { name: true, slug: true, urlGem: true, color: true },
        shapes: { name: true, artShape: true },
        origins: { name: true },
        treatments: { name: true, isNone: true },
        'seller-profiles': { shopName: true, slug: true, isHouse: true, verified: true },
        media: { url: true, alt: true, width: true, height: true },
      },
    })
    return result.docs.map((d) => toStoneCardView(d as never)).filter((v): v is StoneCardView => v !== null)
  },
  ['stone-cards'],
  { tags: ['stones'], revalidate: 300 },
)

export type MenuGemType = { name: string; slug: string; color: string }

export const getMenuGemTypes = unstable_cache(
  async (): Promise<MenuGemType[]> => {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'gem-types',
      overrideAccess: false,
      depth: 0,
      limit: 40,
      sort: 'order',
      select: { name: true, slug: true, color: true },
    })
    return result.docs.map((g) => ({ name: g.name, slug: g.slug ?? '', color: g.color }))
  },
  ['menu-gem-types'],
  { tags: ['gem-types'], revalidate: 3600 },
)
