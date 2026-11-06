import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

import { toStoneDetailView, type StoneDetailView } from '@/lib/views/stone-detail'
import { STONE_CARD_SELECT, toStoneCardView, type StoneCardView } from '@/lib/views/stone'

import { CARD_POPULATE } from './queries'

/** Fields the stone page may read. Private fields are never selected. */
const DETAIL_SELECT = {
  ...STONE_CARD_SELECT,
  shortDescription: true,
  shade: true,
  labColorStated: true,
  secondaryHue: true,
  tone: true,
  saturation: true,
  distribution: true,
  colorChange: true,
  phenomena: true,
  variety: true,
  videos: true,
  has360: true,
  clarity: true,
  transparency: true,
  quantity: true,
  treatmentNotes: true,
  originCountry: true,
  mine: true,
  lab: true,
  reportNumber: true,
  reportUrl: true,
  certificatePdf: true,
  inspection: { verified: true, date: true },
  compareAtPrice: true,
  // The listed total in USD, for the insured-shipping estimate (E1). Not a trade price.
  priceUsd: true,
  acceptOffers: true,
  shipsFrom: true,
  specimen: true,
  updatedAt: true,
} as const

const DETAIL_POPULATE = {
  ...CARD_POPULATE,
  'color-families': { name: true, slug: true },
  'color-shades': { name: true, labOnly: true, hex: true },
  'gem-types': { name: true, slug: true, urlGem: true, color: true, mohs: true, birthstone: true, summary: true },
  origins: { name: true, slug: true, region: true, country: true, story: true, mapPosition: true, lat: true, lng: true },
  treatments: { name: true, isNone: true, explanation: true },
  labs: { name: true, verifyUrlTemplate: true },
  'seller-profiles': {
    shopName: true,
    slug: true,
    isHouse: true,
    verified: true,
    level: true,
    location: true,
    tagline: true,
    logo: true,
    stats: true,
  },
  media: { url: true, alt: true, width: true, height: true, mimeType: true },
} as const

export const getStoneBySlug = (slug: string) =>
  unstable_cache(
    async (): Promise<StoneDetailView | null> => {
      const payload = await getPayload({ config: configPromise })
      const res = await payload.find({
        collection: 'stones',
        overrideAccess: false,
        depth: 2,
        limit: 1,
        where: { and: [{ slug: { equals: slug } }, { status: { in: ['live', 'reserved', 'sold'] } }] },
        select: DETAIL_SELECT,
        populate: DETAIL_POPULATE,
      })
      return res.docs[0] ? toStoneDetailView(res.docs[0] as never) : null
    },
    ['stone-detail', slug],
    { tags: ['stones', `stone_${slug}`], revalidate: 600 },
  )()

/** More from this seller, and related stones of the same gem (excluding this one). */
export const getStoneNeighbours = unstable_cache(
  async (stone: { id: number; sellerSlug: string; gemSlug: string }) => {
    const payload = await getPayload({ config: configPromise })
    const find = async (where: Where) =>
      (
        await payload.find({
          collection: 'stones',
          overrideAccess: false,
          depth: 1,
          limit: 4,
          sort: ['-rankScore', '-createdAt'],
          where: {
            and: [{ id: { not_equals: stone.id } }, { status: { in: ['live', 'reserved'] } }, where],
          },
          select: STONE_CARD_SELECT,
          populate: CARD_POPULATE,
        })
      ).docs
        .map((d) => toStoneCardView(d as never))
        .filter((v): v is StoneCardView => v !== null)
    const [fromSeller, related] = await Promise.all([
      find({ 'seller.slug': { equals: stone.sellerSlug } }),
      find({ 'gemType.slug': { equals: stone.gemSlug } }),
    ])
    return { fromSeller, related: related.filter((r) => !fromSeller.some((f) => f.id === r.id)) }
  },
  ['stone-neighbours'],
  { tags: ['stones'], revalidate: 600 },
)

/** Card data for the "recently viewed" strip (slugs come from the visitor's browser). */
export async function getStoneCardsBySlugs(slugs: string[]): Promise<StoneCardView[]> {
  const clean = slugs.filter((s) => /^[a-z0-9-]{1,120}$/.test(s)).slice(0, 8)
  if (!clean.length) return []
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'stones',
    overrideAccess: false,
    depth: 1,
    limit: 8,
    where: { and: [{ slug: { in: clean } }, { status: { in: ['live', 'reserved', 'sold'] } }] },
    select: STONE_CARD_SELECT,
    populate: CARD_POPULATE,
  })
  const views = res.docs.map((d) => toStoneCardView(d as never)).filter((v): v is StoneCardView => v !== null)
  return clean.map((s) => views.find((v) => v.slug === s)).filter((v): v is StoneCardView => Boolean(v))
}

/** For the Passport PDF and OG image, addressed by SKU. */
export async function getStoneBySku(sku: string): Promise<StoneDetailView | null> {
  if (!/^[A-Z0-9-]{3,40}$/.test(sku)) return null
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'stones',
    overrideAccess: false,
    depth: 0,
    limit: 1,
    where: { and: [{ sku: { equals: sku } }, { status: { in: ['live', 'reserved', 'sold'] } }] },
    select: { slug: true },
  })
  const slug = res.docs[0]?.slug
  return slug ? getStoneBySlug(slug) : null
}
