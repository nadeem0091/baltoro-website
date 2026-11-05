import type { ColorFamily, GemType, Media, Origin, SellerProfile, Shape, Stone, Treatment } from '@/payload-types'

import type { GemArtShape } from '@/components/stone/gem-art'
import type { StoneForm } from '@/components/stone/gem-art-options'
import { perCaratMinor } from '@/domain/money'

/**
 * Public "safe view" of a stone for cards and lists.
 * Build it field by field. Never spread a Payload document into it: private
 * fields (minimum offer, trade prices, seller account, internal notes) must
 * never reach the browser (CLAUDE.md → Security rules).
 */
export type StoneCardView = {
  id: number
  slug: string
  sku: string
  title: string
  status: 'live' | 'reserved' | 'sold'
  form: StoneForm
  gem: { name: string; slug: string; urlSlug: string; color: string }
  art: { shape: GemArtShape | null; color: string }
  image: { url: string; alt: string; width?: number; height?: number } | null
  carats: number | null
  grams: number | null
  pieces: number | null
  dimensions: { length: number; width: number; depth: number | null } | null
  shapeName: string | null
  colorName: string | null
  colorFamily: string | null
  origin: string | null
  originSlug: string | null
  treatment: { name: string; isNone: boolean }
  nature: 'natural' | 'lab-created'
  price: { minor: number; currency: string; unit: string } | null
  /** Per-carat price in the listing currency, when it can be known */
  perCarat: number | null
  priceOnRequest: boolean
  seller: { name: string; slug: string; isHouse: boolean; verified: boolean }
  baltoroVerified: boolean
  isSample: boolean
}

const obj = <T>(v: unknown): T | null => (v && typeof v === 'object' ? (v as T) : null)

export function toStoneCardView(doc: Stone): StoneCardView | null {
  const gem = obj<GemType>(doc.gemType)
  const seller = obj<SellerProfile>(doc.seller)
  const treatment = obj<Treatment>(doc.treatment)
  if (!gem || !seller || !treatment || !doc.slug || !doc.sku) return null
  if (doc.status !== 'live' && doc.status !== 'reserved' && doc.status !== 'sold') return null
  if (doc.nature === 'imitation') return null

  const shape = obj<Shape>(doc.shape)
  const origin = obj<Origin>(doc.origin)
  const cover = obj<Media>(doc.images?.[0])
  const color = doc.colorHex && /^#[0-9a-fA-F]{6}$/.test(doc.colorHex) ? doc.colorHex : gem.color
  const d = doc.dimensions

  return {
    id: doc.id,
    slug: doc.slug,
    sku: doc.sku,
    title: doc.title ?? gem.name,
    status: doc.status,
    form: doc.form as StoneForm,
    gem: { name: gem.name, slug: gem.slug ?? '', urlSlug: gem.urlGem || gem.slug || '', color: gem.color },
    art: { shape: (shape?.artShape as GemArtShape | undefined) ?? null, color },
    image: cover?.url
      ? {
          url: cover.url,
          alt: cover.alt || doc.title || gem.name,
          width: cover.width ?? undefined,
          height: cover.height ?? undefined,
        }
      : null,
    carats: doc.carats ?? null,
    grams: doc.grams ?? null,
    pieces: doc.pieces ?? null,
    dimensions:
      d?.length && d?.width ? { length: d.length, width: d.width, depth: d.depth ?? null } : null,
    shapeName: shape?.name ?? null,
    colorName: doc.colorName ?? null,
    colorFamily: obj<ColorFamily>(doc.family)?.slug ?? null,
    origin: origin ? origin.name : doc.originCountry || null,
    originSlug: origin?.slug ?? null,
    treatment: { name: treatment.name, isNone: Boolean(treatment.isNone) },
    nature: doc.nature === 'lab-created' ? 'lab-created' : 'natural',
    price:
      !doc.priceOnRequest && typeof doc.price === 'number'
        ? { minor: doc.price, currency: doc.currency, unit: doc.pricingUnit }
        : null,
    perCarat:
      !doc.priceOnRequest && typeof doc.price === 'number'
        ? doc.pricingUnit === 'carat'
          ? doc.price
          : doc.pricingUnit === 'stone' || doc.pricingUnit === 'lot'
            ? perCaratMinor(doc.price, doc.carats ?? 0)
            : null
        : null,
    priceOnRequest: Boolean(doc.priceOnRequest),
    seller: {
      name: seller.shopName,
      slug: seller.slug ?? '',
      isHouse: Boolean(seller.isHouse),
      verified: Boolean(seller.verified),
    },
    baltoroVerified: Boolean(doc.inspection?.verified),
    isSample: Boolean(doc.isSample),
  }
}

/** Only the fields a card needs, so queries stay small and private fields are never selected. */
export const STONE_CARD_SELECT = {
  slug: true,
  sku: true,
  title: true,
  status: true,
  form: true,
  gemType: true,
  shape: true,
  colorHex: true,
  colorName: true,
  family: true,
  images: true,
  carats: true,
  grams: true,
  pieces: true,
  dimensions: true,
  origin: true,
  originCountry: true,
  treatment: true,
  nature: true,
  price: true,
  currency: true,
  pricingUnit: true,
  priceOnRequest: true,
  seller: true,
  inspection: { verified: true },
  isSample: true,
} as const
