import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

import { SELLER_CARD_SELECT, sellerReviews, toSellerCard, type ReviewView, type SellerCardView } from './views'

export type DirectoryFilters = { country: string; gem: string; rating: number }

/** Verified sellers for /sellers (spec 9.8). Read as a visitor: suspended shops never appear. */
export const getSellers = unstable_cache(
  async (f: DirectoryFilters): Promise<{ sellers: SellerCardView[]; countries: string[]; gems: { slug: string; name: string }[] }> => {
    const payload = await getPayload({ config: configPromise })
    const base: Where[] = [{ isHouse: { not_equals: true } }, { verified: { equals: true } }, { status: { equals: 'active' } }]
    const and = [...base]
    if (f.country) and.push({ 'location.country': { equals: f.country } })
    if (f.gem) and.push({ 'specialties.slug': { equals: f.gem } })
    if (f.rating) and.push({ 'stats.ratingAverage': { greater_than_equal: f.rating } })
    const [res, all] = await Promise.all([
      payload.find({
        collection: 'seller-profiles',
        overrideAccess: false,
        where: { and },
        depth: 1,
        limit: 200,
        sort: ['-stats.completedSales', 'shopName'],
        select: SELLER_CARD_SELECT,
        populate: { 'gem-types': { name: true, slug: true, color: true }, media: { url: true } },
      }),
      payload.find({
        collection: 'seller-profiles',
        overrideAccess: false,
        where: { and: base },
        depth: 1,
        limit: 500,
        select: { location: true, specialties: true },
        populate: { 'gem-types': { name: true, slug: true } },
      }),
    ])
    const countries = [...new Set(all.docs.map((s) => s.location?.country?.trim()).filter((c): c is string => Boolean(c)))].sort()
    const gems = new Map<string, string>()
    for (const s of all.docs)
      for (const g of s.specialties ?? []) if (typeof g === 'object' && g) gems.set(g.slug, g.name)
    return {
      sellers: res.docs.map((d) => toSellerCard(d as never)),
      countries,
      gems: [...gems].map(([slug, name]) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name)),
    }
  },
  ['seller-directory'],
  { tags: ['seller-profiles'], revalidate: 600 },
)

export const getStorefront = unstable_cache(
  async (slug: string): Promise<{ seller: SellerCardView; reviews: ReviewView[] } | null> => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'seller-profiles',
      overrideAccess: false,
      where: { and: [{ slug: { equals: slug } }, { status: { equals: 'active' } }, { isHouse: { not_equals: true } }] },
      depth: 1,
      limit: 1,
      select: SELLER_CARD_SELECT,
      populate: { 'gem-types': { name: true, slug: true, color: true }, media: { url: true } },
    })
    const doc = res.docs[0]
    if (!doc) return null
    return { seller: toSellerCard(doc as never), reviews: await sellerReviews(payload, doc.id, 12) }
  },
  ['storefront'],
  { tags: ['seller-profiles', 'reviews'], revalidate: 600 },
)
