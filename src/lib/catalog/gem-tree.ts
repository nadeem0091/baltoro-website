import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { getColorTree } from './color-tree'
import { buildTree, rollUpCounts, type GemLevel, type GemNode, type GemTree } from '@/domain/gem-tree'

/**
 * The public gem tree (approved nodes only: it is read as an anonymous visitor), cached
 * until a gem type changes. Only public fields are selected.
 */
export const getGemNodes = unstable_cache(
  async (): Promise<GemNode[]> => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'gem-types',
      overrideAccess: false,
      depth: 0,
      limit: 2000,
      pagination: false,
      select: {
        name: true,
        slug: true,
        level: true,
        parent: true,
        menuGem: true,
        urlGem: true,
        aliases: true,
        color: true,
        colors: true,
        foundInPakistan: true,
        order: true,
        summary: true,
      },
    })
    const { families } = await getColorTree()
    const familySlugs = new Map(families.map((f) => [f.id, f.slug]))
    return res.docs.map((d) => ({
      id: d.id,
      name: d.name,
      slug: d.slug ?? String(d.id),
      level: (d.level ?? 'gem') as GemLevel,
      parentId: typeof d.parent === 'object' ? (d.parent?.id ?? null) : (d.parent ?? null),
      menuGem: Boolean(d.menuGem),
      urlGem: d.urlGem || d.slug || String(d.id),
      aliases: d.aliases ?? [],
      color: d.color,
      colorFamilies: (d.colors ?? []).map((c) => familySlugs.get(typeof c === 'object' ? c.id : c) ?? '').filter(Boolean),
      foundInPakistan: Boolean(d.foundInPakistan),
      order: d.order ?? 100,
      summary: d.summary ?? null,
    }))
  },
  ['gem-tree-nodes'],
  { tags: ['gem-types', 'color-families'], revalidate: 3600 },
)

export async function getGemTree(): Promise<GemTree> {
  return buildTree(await getGemNodes())
}

/** Live and reserved stones per gem node, own (directly linked) only. */
const getOwnStoneCounts = unstable_cache(
  async (): Promise<[number, number][]> => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'stones',
      overrideAccess: false,
      depth: 0,
      limit: 20000,
      pagination: false,
      where: { status: { in: ['live', 'reserved'] } },
      select: { gemType: true },
    })
    const own = new Map<number, number>()
    for (const s of res.docs) {
      const id = typeof s.gemType === 'object' ? s.gemType?.id : s.gemType
      if (id) own.set(id, (own.get(id) ?? 0) + 1)
    }
    return [...own]
  },
  ['gem-tree-own-counts'],
  { tags: ['stones'], revalidate: 300 },
)

/** Stones per node, counting everything beneath it (Quartz includes Amethyst). */
export async function getGemCounts(tree: GemTree): Promise<Map<number, number>> {
  return rollUpCounts(tree, new Map(await getOwnStoneCounts()))
}
