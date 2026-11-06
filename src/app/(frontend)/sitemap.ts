import configPromise from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { getColorTree } from '@/lib/catalog/color-tree'
import { getGuideIndex } from '@/lib/guide'
import { getGemCounts, getGemTree } from '@/lib/catalog/gem-tree'
import { getJournal } from '@/lib/journal'
import { getVideos } from '@/lib/videos'
import { colorHref, formHref, gemHref, originHref, sellerHref, stoneHref } from '@/lib/links'
import { getPolicies } from '@/lib/policies'
import { getServerSideURL } from '@/utilities/getURL'

export const revalidate = 3600

/**
 * sitemap.xml (spec 13). Built as an anonymous visitor, so it can only list
 * what the public may see: no trade-only stones, no account or trade pages,
 * no prices of any kind, no draft guides or policies.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getServerSideURL()
  const payload = await getPayload({ config: configPromise })
  const [videos, [stones, gems, origins, sellers, guides, journal, policies]] = await Promise.all([getVideos(500), Promise.all([
    payload.find({
      collection: 'stones',
      overrideAccess: false,
      where: { status: { in: ['live', 'reserved', 'sold'] } },
      depth: 1,
      limit: 5000,
      pagination: false,
      select: { slug: true, gemType: true, updatedAt: true },
      populate: { 'gem-types': { slug: true, urlGem: true } },
    }),
    getGemTree(),
    payload.find({ collection: 'origins', overrideAccess: false, depth: 0, limit: 200, pagination: false, select: { slug: true } }),
    payload.find({
      collection: 'seller-profiles',
      overrideAccess: false,
      where: { and: [{ isHouse: { not_equals: true } }, { status: { equals: 'active' } }] },
      depth: 0,
      limit: 1000,
      pagination: false,
      select: { slug: true, updatedAt: true },
    }),
    getGuideIndex(),
    getJournal(500),
    getPolicies(),
  ])])

  const gemCounts = await getGemCounts(gems)
  const colorTree = await getColorTree()
  const page = (path: string, priority = 0.5, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: base + path,
    priority,
    ...(lastModified ? { lastModified } : {}),
  })

  return [
    page('/', 1),
    page('/collection', 0.9),
    page('/sellers', 0.6),
    page('/trade', 0.6),
    page('/sell', 0.6),
    page('/our-story', 0.6),
    page('/origins', 0.6),
    page('/gem-guide', 0.6),
    ...(journal.length || videos.length ? [page('/journal', 0.5)] : []),
    ...(videos.length ? [page('/videos', 0.5)] : []),
    page('/secure-deal', 0.6),
    page('/how-to-pay', 0.4),
    page('/private-viewing', 0.4),
    page('/contact', 0.4),
    page('/policies', 0.3),
    page('/gems', 0.6),
    // Menu gems and any node with stones; empty type pages stay out of search engines' way
    ...gems.nodes
      .filter((g) => g.menuGem || (gemCounts.get(g.id) ?? 0) > 0)
      .map((g) => page(gemHref(g.slug), 0.8)),
    page('/colors', 0.6),
    ...colorTree.families.map((c) => page(colorHref(c.slug), 0.6)),
    ...origins.docs.map((o) => page(originHref(o.slug as string), 0.6)),
    ...STONE_FORMS.map((f) => page(formHref(f.slug), 0.6)),
    ...stones.docs
      .filter((s) => s.slug && typeof s.gemType === 'object' && s.gemType?.slug)
      .map((s) => page(stoneHref({ slug: s.slug!, gem: { slug: (s.gemType as { slug: string }).slug, urlSlug: (s.gemType as { urlGem?: string | null }).urlGem } }), 0.7, s.updatedAt)),
    ...sellers.docs.map((s) => page(sellerHref(s.slug), 0.5, s.updatedAt)),
    ...guides.filter((g) => g.status === 'published').map((g) => page(`/gem-guide/${g.slug}`, 0.6)),
    ...journal.map((p) => page(`/journal/${p.slug}`, 0.5, p.publishedAt ?? undefined)),
    ...videos.map((v) => page(`/videos/${v.slug}`, 0.5, v.updatedAt)),
    ...policies.filter((p) => !p.draft).map((p) => page(`/policies/${p.slug}`, 0.2, p.updatedAt)),
  ]
}
