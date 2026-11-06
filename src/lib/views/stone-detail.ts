import { DISTRIBUTIONS, PHENOMENA, SATURATIONS, TONES } from '@/domain/colors'
import { sizeClassLabel } from '@/domain/specimen'
import type { GemType, Lab, Media, Origin, SellerProfile, Shape, Stone, Treatment, ColorFamily, ColorShade } from '@/payload-types'

import type { GemArtShape } from '@/components/stone/gem-art'
import type { StoneForm } from '@/components/stone/gem-art-options'
import { perCaratMinor } from '@/domain/money'

/**
 * Public view of one stone for its page, Gem Passport, PDF, OG image and JSON-LD.
 * Built field by field: minimum offers, trade prices, the seller's account,
 * inspection notes and inspector never leave the server.
 */

export type MediaItem =
  | { kind: 'image'; url: string; alt: string; width?: number; height?: number }
  | { kind: 'video'; url: string; poster: string; is360: boolean; alt: string }

export type StoneDetailView = {
  id: number
  sku: string
  slug: string
  title: string
  status: 'live' | 'reserved' | 'sold'
  form: StoneForm
  shortDescription: string | null
  gem: {
    name: string
    slug: string
    urlSlug: string
    color: string
    mohs: string | null
    birthstone: string | null
    summary: string | null
  }
  variety: string | null
  art: { shape: GemArtShape | null; color: string }
  media: MediaItem[]
  shapeName: string | null
  carats: number | null
  grams: number | null
  pieces: number | null
  quantity: number
  dimensions: { length: number; width: number; depth: number | null } | null
  specimen: { matrix: string | null; associated: string[]; sizeClass: string | null } | null
  colorName: string | null
  color: {
    family: string | null
    familySlug: string | null
    shade: string | null
    /** A lab-defined term: shown only with "per lab report" */
    shadeIsLabTerm: boolean
    secondaryHue: string | null
    tone: string | null
    saturation: string | null
    distribution: string | null
    colorChange: { daylight: string | null; incandescent: string | null } | null
    phenomena: string[]
  }
  clarity: string | null
  transparency: string | null
  nature: 'natural' | 'lab-created'
  treatment: { name: string; isNone: boolean; explanation: string | null; notes: string | null }
  origin: {
    name: string
    slug: string | null
    region: string | null
    country: string | null
    story: string | null
    map: { x: number; y: number } | null
    /** Area-level coordinates (0.1°) for the small map pin, never a mine point */
    point: { lat: number; lng: number } | null
  } | null
  mine: string | null
  certificate: {
    lab: string | null
    reportNumber: string | null
    verifyUrl: string | null
    pdfUrl: string | null
    previewUrl: string | null
  } | null
  baltoroVerified: { date: string | null } | null
  price: { minor: number; currency: string; unit: string } | null
  perCarat: number | null
  /** Listed total in US dollars (whole units), for matching the shipping table; null on request */
  valueUsd: number | null
  compareAt: number | null
  priceOnRequest: boolean
  acceptOffers: boolean
  seller: {
    name: string
    slug: string
    isHouse: boolean
    verified: boolean
    city: string | null
    country: string | null
    tagline: string | null
    logo: string | null
    completedSales: number
    ratingAverage: number | null
    ratingCount: number
    responseHours: number | null
    level: 'new' | 'trusted'
  }
  shipsFrom: { country: string | null; city: string | null }
  isSample: boolean
  updatedAt: string
}

const obj = <T>(v: unknown): T | null => (v && typeof v === 'object' ? (v as T) : null)

const CLARITY: Record<string, string> = {
  'loupe-clean': 'Loupe clean',
  'eye-clean': 'Eye clean',
  'slightly-included': 'Slightly included',
  included: 'Included',
  opaque: 'Opaque',
}

function mediaItem(m: Media, alt: string, is360: boolean): MediaItem | null {
  if (!m.url) return null
  if (m.mimeType?.startsWith('video/')) {
    const poster = m.url.includes('res.cloudinary.com')
      ? m.url.replace('/upload/', '/upload/so_0,f_auto,q_auto,w_1400/').replace(/\.mp4$/i, '.jpg')
      : ''
    return { kind: 'video', url: m.url, poster, is360, alt: m.alt || alt }
  }
  return { kind: 'image', url: m.url, alt: m.alt || alt, width: m.width ?? undefined, height: m.height ?? undefined }
}

export function toStoneDetailView(doc: Stone): StoneDetailView | null {
  const gem = obj<GemType>(doc.gemType)
  const seller = obj<SellerProfile>(doc.seller)
  const treatment = obj<Treatment>(doc.treatment)
  if (!gem || !seller || !treatment || !doc.slug || !doc.sku) return null
  if (doc.status !== 'live' && doc.status !== 'reserved' && doc.status !== 'sold') return null
  if (doc.nature === 'imitation') return null

  const title = doc.title ?? gem.name
  const shape = obj<Shape>(doc.shape)
  const origin = obj<Origin>(doc.origin)
  const lab = obj<Lab>(doc.lab)
  const cert = obj<Media>(doc.certificatePdf)
  const logo = obj<Media>(seller.logo)
  const family = obj<ColorFamily>(doc.family)
  const shade = obj<ColorShade>(doc.shade)
  const color = doc.colorHex && /^#[0-9a-fA-F]{6}$/.test(doc.colorHex) ? doc.colorHex : (shade?.hex ?? gem.color)
  const d = doc.dimensions

  const media: MediaItem[] = [
    ...(doc.images ?? []).map((m) => obj<Media>(m)).filter((m): m is Media => m !== null).map((m, i) => mediaItem(m, `${title}, photo ${i + 1}`, false)),
    ...(doc.videos ?? []).map((m) => obj<Media>(m)).filter((m): m is Media => m !== null).map((m, i) => mediaItem(m, `${title}, video ${i + 1}`, Boolean(doc.has360) && i === 0)),
  ].filter((m): m is MediaItem => m !== null)

  const verifyUrl =
    doc.reportUrl ||
    (lab?.verifyUrlTemplate && doc.reportNumber && !doc.reportNumber.startsWith('SAMPLE')
      ? lab.verifyUrlTemplate.replace('{report}', encodeURIComponent(doc.reportNumber))
      : null)

  const price =
    !doc.priceOnRequest && typeof doc.price === 'number'
      ? { minor: doc.price, currency: doc.currency, unit: doc.pricingUnit }
      : null

  return {
    id: doc.id,
    sku: doc.sku,
    slug: doc.slug,
    title,
    status: doc.status,
    form: doc.form as StoneForm,
    shortDescription: doc.shortDescription ?? null,
    gem: {
      name: gem.name,
      slug: gem.slug ?? '',
      urlSlug: gem.urlGem || gem.slug || '',
      color: gem.color,
      mohs: gem.mohs ?? null,
      birthstone: gem.birthstone ?? null,
      summary: gem.summary ?? null,
    },
    variety: doc.variety ?? null,
    art: { shape: (shape?.artShape as GemArtShape | undefined) ?? null, color },
    media,
    shapeName: shape?.name ?? null,
    carats: doc.carats ?? null,
    grams: doc.grams ?? null,
    pieces: doc.pieces ?? null,
    quantity: doc.quantity ?? 1,
    dimensions: d?.length && d?.width ? { length: d.length, width: d.width, depth: d.depth ?? null } : null,
    specimen:
      doc.form === 'specimen'
        ? {
            matrix: doc.specimen?.matrix ?? null,
            associated: doc.specimen?.associated ?? [],
            sizeClass: sizeClassLabel(doc.specimen?.sizeClass),
          }
        : null,
    colorName: doc.colorName ?? null,
    color: {
      family: family?.name ?? null,
      familySlug: family?.slug ?? null,
      // A lab term only ever shows when the report states it
      shade: shade && (!shade.labOnly || doc.labColorStated) ? shade.name : null,
      shadeIsLabTerm: Boolean(shade?.labOnly),
      secondaryHue: doc.secondaryHue ?? null,
      tone: TONES.find((x) => x.value === doc.tone)?.label ?? null,
      saturation: SATURATIONS.find((x) => x.value === doc.saturation)?.label ?? null,
      distribution: DISTRIBUTIONS.find((x) => x.value === doc.distribution)?.label ?? null,
      colorChange: doc.colorChange?.daylight || doc.colorChange?.incandescent ? { daylight: doc.colorChange.daylight ?? null, incandescent: doc.colorChange.incandescent ?? null } : null,
      phenomena: (doc.phenomena ?? []).map((p: string) => PHENOMENA.find((x) => x.value === p)?.label ?? p),
    },
    clarity: doc.clarity ? (CLARITY[doc.clarity] ?? doc.clarity) : null,
    transparency: doc.transparency ?? null,
    nature: doc.nature === 'lab-created' ? 'lab-created' : 'natural',
    treatment: {
      name: treatment.name,
      isNone: Boolean(treatment.isNone),
      explanation: treatment.explanation ?? null,
      notes: doc.treatmentNotes ?? null,
    },
    origin: origin
      ? {
          name: origin.name,
          slug: origin.slug ?? null,
          region: origin.region ?? null,
          country: origin.country ?? null,
          story: origin.story ?? null,
          map:
            typeof origin.mapPosition?.x === 'number' && typeof origin.mapPosition?.y === 'number'
              ? { x: origin.mapPosition.x, y: origin.mapPosition.y }
              : null,
          point: typeof origin.lat === 'number' && typeof origin.lng === 'number' ? { lat: origin.lat, lng: origin.lng } : null,
        }
      : doc.originCountry
        ? { name: doc.originCountry, slug: null, region: null, country: doc.originCountry, story: null, map: null, point: null }
        : null,
    mine: doc.mine ?? null,
    certificate:
      lab || doc.reportNumber || cert
        ? {
            lab: lab?.name ?? null,
            reportNumber: doc.reportNumber ?? null,
            verifyUrl,
            pdfUrl: cert?.url ?? null,
            previewUrl: cert?.url?.includes('res.cloudinary.com')
              ? cert.url.replace('/upload/', '/upload/pg_1,f_auto,q_auto,w_600/').replace(/\.pdf$/i, '.jpg')
              : null,
          }
        : null,
    baltoroVerified: doc.inspection?.verified ? { date: doc.inspection.date ?? null } : null,
    price,
    valueUsd: price && typeof doc.priceUsd === 'number' ? doc.priceUsd / 100 : null,
    perCarat:
      price && (price.unit === 'stone' || price.unit === 'lot')
        ? perCaratMinor(price.minor, doc.carats ?? 0)
        : price?.unit === 'carat'
          ? price.minor
          : null,
    compareAt: price && typeof doc.compareAtPrice === 'number' && doc.compareAtPrice > price.minor ? doc.compareAtPrice : null,
    priceOnRequest: Boolean(doc.priceOnRequest),
    acceptOffers: Boolean(doc.acceptOffers),
    seller: {
      name: seller.shopName,
      slug: seller.slug ?? '',
      isHouse: Boolean(seller.isHouse),
      verified: Boolean(seller.verified),
      city: seller.location?.city ?? null,
      country: seller.location?.country ?? null,
      tagline: seller.tagline ?? null,
      logo: logo?.url ?? null,
      completedSales: seller.stats?.completedSales ?? 0,
      ratingAverage: seller.stats?.ratingAverage ?? null,
      ratingCount: seller.stats?.ratingCount ?? 0,
      responseHours: seller.stats?.responseHours ?? null,
      level: seller.level,
    },
    shipsFrom: { country: doc.shipsFrom?.country ?? null, city: doc.shipsFrom?.city ?? null },
    isSample: Boolean(doc.isSample),
    updatedAt: doc.updatedAt,
  }
}
