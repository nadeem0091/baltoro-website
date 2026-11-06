import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { menuGems } from '@/domain/gem-tree'
import { getGemCounts, getGemTree } from '@/lib/catalog/gem-tree'
import { getGbMarkers } from '@/lib/origin-map'
import { CARD_POPULATE } from '@/lib/catalog/queries'
import { STONE_CARD_SELECT, toStoneCardView, type StoneCardView } from '@/lib/views/stone'

const PUBLIC_AVAILABLE = { status: { in: ['live', 'reserved'] } }

/** Menu gems with how many stones are available, types included (for "Shop by gem"). */
export async function getGemTypeCounts() {
  const tree = await getGemTree()
  const counts = await getGemCounts(tree)
  return menuGems(tree)
    .map((t) => ({ name: t.name, slug: t.slug, color: t.color, count: counts.get(t.id) ?? 0 }))
    .filter((t) => t.count > 0)
}

/** Up to four stones per hue, for the color spectrum explorer. */
export const getSpectrumStones = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'stones',
      overrideAccess: false,
      depth: 1,
      limit: 300,
      sort: ['-rankScore', '-createdAt'],
      where: { and: [PUBLIC_AVAILABLE, { family: { exists: true } }] },
      select: STONE_CARD_SELECT,
      populate: CARD_POPULATE,
    })
    const byHue: Record<string, StoneCardView[]> = {}
    for (const doc of res.docs) {
      const v = toStoneCardView(doc as never)
      if (!v?.colorFamily) continue
      const list = (byHue[v.colorFamily] ??= [])
      if (list.length < 4) list.push(v)
    }
    return byHue
  },
  ['home-spectrum'],
  { tags: ['stones'], revalidate: 600 },
)

export type FeaturedSeller = {
  name: string
  slug: string
  tagline: string | null
  location: string | null
  logo: string | null
  count: number
  specialties: string[]
  isSample: boolean
}

/** Verified sellers with stones on sale; the section hides when there are none. */
export const getFeaturedSellers = unstable_cache(
  async (): Promise<FeaturedSeller[]> => {
    const payload = await getPayload({ config: configPromise })
    const sellers = await payload.find({
      collection: 'seller-profiles',
      overrideAccess: false,
      depth: 1,
      limit: 6,
      where: { and: [{ verified: { equals: true } }, { isHouse: { not_equals: true } }] },
      select: { shopName: true, slug: true, tagline: true, location: true, logo: true, specialties: true, isSample: true },
      populate: { media: { url: true }, 'gem-types': { name: true } },
    })
    const withCounts = await Promise.all(
      sellers.docs.map(async (s) => {
        const { totalDocs } = await payload.count({
          collection: 'stones',
          overrideAccess: false,
          where: { and: [PUBLIC_AVAILABLE, { seller: { equals: s.id } }] },
        })
        return {
          name: s.shopName,
          slug: s.slug,
          tagline: s.tagline ?? null,
          location: [s.location?.city, s.location?.country].filter(Boolean).join(', ') || null,
          logo: typeof s.logo === 'object' && s.logo?.url ? s.logo.url : null,
          count: totalDocs,
          specialties: (s.specialties ?? []).map((g) => (typeof g === 'object' ? g.name : '')).filter(Boolean),
          isSample: Boolean(s.isSample),
        }
      }),
    )
    return withCounts.filter((s) => s.count > 0).slice(0, 3)
  },
  ['home-featured-sellers'],
  { tags: ['stones'], revalidate: 600 },
)

export const getJournalHighlights = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      depth: 1,
      limit: 3,
      sort: '-publishedAt',
      select: { title: true, slug: true, publishedAt: true, meta: true, heroImage: true },
      populate: { media: { url: true, alt: true } },
    })
    return res.docs.map((p) => ({
      title: p.title,
      slug: p.slug ?? '',
      description: p.meta?.description ?? null,
      date: p.publishedAt ?? null,
      image: typeof p.heroImage === 'object' && p.heroImage?.url ? p.heroImage.url : null,
    }))
  },
  ['home-journal'],
  { tags: ['posts'], revalidate: 600 },
)

export const getTestimonials = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'testimonials',
      overrideAccess: false,
      depth: 0,
      limit: 6,
      sort: 'order',
      select: { quote: true, name: true, location: true, role: true },
    })
    return res.docs
  },
  ['home-testimonials'],
  { tags: ['testimonials'], revalidate: 600 },
)

/** Gilgit-Baltistan localities with live stone counts, placed from their coordinates (origin map). */
export const getOriginMarkers = getGbMarkers
