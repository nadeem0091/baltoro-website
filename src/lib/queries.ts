import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

import { descendantsOf, menuGems, type GemNode } from '@/domain/gem-tree'

import { getGemCounts, getGemTree } from './catalog/gem-tree'
import { getPublicMarketplaceFacts } from './settings'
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

export type MenuGemKind = { name: string; slug: string; color: string; count: number }
export type MenuGemType = MenuGemKind & { types: MenuGemKind[] }

/**
 * The shop menu (Update 02+03 B2): each menu gem with the types beneath it and live counts.
 * Types without stones are left out unless Marketplace Settings says to show all.
 */
export async function getMenuGemTypes(): Promise<MenuGemType[]> {
  const [tree, facts] = await Promise.all([getGemTree(), getPublicMarketplaceFacts()])
  const counts = await getGemCounts(tree)
  const kind = (n: GemNode): MenuGemKind => ({ name: n.name, slug: n.slug, color: n.color, count: counts.get(n.id) ?? 0 })
  return menuGems(tree).map((gem) => ({
    ...kind(gem),
    types: descendantsOf(tree, gem)
      .slice(1)
      .filter((t) => facts.menuShowAllTypes || (counts.get(t.id) ?? 0) > 0)
      .map(kind),
  }))
}
