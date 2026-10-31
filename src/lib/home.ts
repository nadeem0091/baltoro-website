import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { SPECTRUM } from '@/domain/colors'
import { CARD_POPULATE } from '@/lib/catalog/queries'
import { STONE_CARD_SELECT, toStoneCardView, type StoneCardView } from '@/lib/views/stone'

const PUBLIC_AVAILABLE = { status: { in: ['live', 'reserved'] } }

/** Gem types with how many stones are available (for "Shop by gem"). */
export const getGemTypeCounts = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const [types, stones] = await Promise.all([
      payload.find({
        collection: 'gem-types',
        overrideAccess: false,
        depth: 0,
        limit: 60,
        sort: 'order',
        select: { name: true, slug: true, color: true },
      }),
      payload.find({
        collection: 'stones',
        overrideAccess: false,
        depth: 0,
        limit: 5000,
        where: PUBLIC_AVAILABLE,
        select: { gemType: true },
      }),
    ])
    const counts = new Map<number, number>()
    for (const s of stones.docs) {
      const id = typeof s.gemType === 'object' ? s.gemType?.id : s.gemType
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1)
    }
    return types.docs
      .map((t) => ({ name: t.name, slug: t.slug, color: t.color, count: counts.get(t.id) ?? 0 }))
      .filter((t) => t.count > 0)
  },
  ['home-gem-counts'],
  { tags: ['stones', 'gem-types'], revalidate: 600 },
)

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
      where: { and: [PUBLIC_AVAILABLE, { colorFamily: { in: SPECTRUM.map((c) => c.value) } }] },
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

/** Origins with map positions and available stone counts (origin map). */
export const getOriginMarkers = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const [origins, stones] = await Promise.all([
      payload.find({
        collection: 'origins',
        overrideAccess: false,
        depth: 0,
        limit: 50,
        sort: 'order',
        select: { name: true, slug: true, mapPosition: true },
      }),
      payload.find({
        collection: 'stones',
        overrideAccess: false,
        depth: 0,
        limit: 5000,
        where: PUBLIC_AVAILABLE,
        select: { origin: true },
      }),
    ])
    const counts = new Map<number, number>()
    for (const s of stones.docs) {
      const id = typeof s.origin === 'object' ? s.origin?.id : s.origin
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1)
    }
    return origins.docs
      .filter((o) => typeof o.mapPosition?.x === 'number' && typeof o.mapPosition?.y === 'number')
      .map((o) => ({
        name: o.name,
        slug: o.slug,
        x: o.mapPosition!.x as number,
        y: o.mapPosition!.y as number,
        count: counts.get(o.id) ?? 0,
      }))
  },
  ['origin-markers'],
  { tags: ['stones', 'origins'], revalidate: 600 },
)
