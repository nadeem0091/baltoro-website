import { randomBytes } from 'node:crypto'
import type { Payload } from 'payload'

import { seedCatalog } from './catalog'

/**
 * SAMPLE DATA: 24 stones from BALTORO and 3 fictional sellers, for design
 * review. Every document is flagged isSample and removed by deleteSamples()
 * (admin dashboard button, or `npm run samples:delete`).
 */

const SELLERS = [
  {
    key: 'karakoram',
    shopName: 'Karakoram Cutting Works',
    tagline: 'Precision-cut tourmaline and peridot',
    city: 'Gilgit',
    country: 'Pakistan',
    level: 'trusted' as const,
    completedSales: 0,
  },
  {
    key: 'indus',
    shopName: 'Indus Mineral House',
    tagline: 'Rough and specimens, straight from the valleys',
    city: 'Peshawar',
    country: 'Pakistan',
    level: 'new' as const,
    completedSales: 0,
  },
  {
    key: 'mira',
    shopName: 'Atelier Mira Gems',
    tagline: 'Certified sapphire and emerald',
    city: 'Bangkok',
    country: 'Thailand',
    level: 'trusted' as const,
    completedSales: 0,
  },
]

type S = {
  gem: string
  form: 'faceted' | 'cabochon' | 'rough' | 'specimen' | 'parcel' | 'bead' | 'carving'
  shape?: string
  carats?: number
  grams?: number
  dims?: [number, number, number?]
  pieces?: number
  colorName: string
  colorHex?: string
  colorFamily?: string
  clarity?: 'loupe-clean' | 'eye-clean' | 'slightly-included' | 'included' | 'opaque'
  treatment: string
  origin?: string
  originCountry?: string
  price?: number // major units
  currency?: 'USD' | 'PKR'
  unit?: 'stone' | 'carat' | 'gram' | 'kg' | 'lot'
  onRequest?: boolean
  seller: 'house' | 'karakoram' | 'indus' | 'mira'
  status?: 'live' | 'reserved' | 'sold'
  verified?: boolean
  lab?: string
  variety?: string
  short: string
}

const STONES: S[] = [
  { gem: 'Aquamarine', form: 'faceted', shape: 'Oval', carats: 4.21, dims: [11.2, 9.1, 6.4], colorName: 'Medium sea blue', clarity: 'eye-clean', treatment: 'None', origin: 'Shigar Valley', price: 1850, seller: 'house', verified: true, short: 'A clean, lively oval with even color face-up.' },
  { gem: 'Aquamarine', form: 'faceted', shape: 'Emerald', carats: 7.86, dims: [13.9, 10.2, 7.1], colorName: 'Light blue', clarity: 'loupe-clean', treatment: 'None', origin: 'Shigar Valley', onRequest: true, seller: 'house', verified: true, short: 'A long, calm step cut with a bright table.' },
  { gem: 'Aquamarine', form: 'specimen', grams: 182, dims: [92, 48, 41], colorName: 'Pale blue on feldspar', colorHex: '#8FD3DA', treatment: 'None', origin: 'Braldu', price: 2600, seller: 'house', short: 'Two terminated crystals on matrix.' },
  { gem: 'Aquamarine', form: 'rough', grams: 46, colorName: 'Light blue', treatment: 'None', origin: 'Haramosh', price: 14, unit: 'gram', seller: 'indus', short: 'Facet-grade pieces, mixed sizes.' },
  { gem: 'Tourmaline', form: 'faceted', shape: 'Cushion', carats: 3.12, dims: [9, 8.6, 6], colorName: 'Hot pink', clarity: 'eye-clean', treatment: 'None', price: 940, seller: 'karakoram', short: 'Saturated pink with a crisp, even pattern.' },
  { gem: 'Tourmaline', form: 'faceted', shape: 'Pear', carats: 2.48, dims: [10.1, 6.9, 4.8], colorName: 'Forest green', colorFamily: 'green', colorHex: '#2F7D5B', clarity: 'eye-clean', treatment: 'None', origin: 'Skardu', price: 520, seller: 'karakoram', short: 'A deep green pear, well proportioned.' },
  { gem: 'Tourmaline', form: 'specimen', grams: 64, dims: [58, 21, 19], colorName: 'Bicolor pink and green', colorFamily: 'multicolor', colorHex: '#C9637E', treatment: 'None', origin: 'Braldu', price: 1200, seller: 'indus', short: 'A single bicolor crystal with a clean termination.' },
  { gem: 'Topaz', form: 'faceted', shape: 'Oval', carats: 6.05, dims: [12.4, 10.1, 7.2], colorName: 'Sherry', colorHex: '#C98B4A', clarity: 'loupe-clean', treatment: 'None', origin: 'Skardu', price: 680, seller: 'house', short: 'Warm sherry color, very bright.' },
  { gem: 'Morganite', form: 'faceted', shape: 'Cushion', carats: 5.4, dims: [11.8, 11.6, 7.9], colorName: 'Peach pink', clarity: 'eye-clean', treatment: 'Heated', origin: 'Shigar Valley', price: 1250, seller: 'house', status: 'sold', short: 'A soft peach cushion.' },
  { gem: 'Apatite', form: 'faceted', shape: 'Trillion', carats: 1.86, dims: [8.4, 8.4, 4.5], colorName: 'Neon blue-green', clarity: 'slightly-included', treatment: 'None', origin: 'Skardu', price: 260, seller: 'karakoram', short: 'Vivid color; a softer stone for pendants and earrings.' },
  { gem: 'Ruby', form: 'cabochon', carats: 3.95, dims: [9.8, 8.1, 5.2], colorName: 'Purplish red', clarity: 'included', treatment: 'None', origin: 'Hunza', price: 1100, seller: 'house', verified: true, short: 'A smooth dome with strong red fluorescence in daylight.' },
  { gem: 'Ruby', form: 'specimen', grams: 210, dims: [74, 55, 38], colorName: 'Red crystals in white marble', treatment: 'None', origin: 'Hunza', price: 890, seller: 'indus', short: 'Several ruby crystals set in their marble host.' },
  { gem: 'Spinel', form: 'faceted', shape: 'Cushion', carats: 1.42, dims: [7.1, 6.6, 4.3], colorName: 'Hot pink-red', clarity: 'eye-clean', treatment: 'None', origin: 'Hunza', price: 1600, seller: 'house', lab: 'Local lab', short: 'A bright spinel with fine color.' },
  { gem: 'Spinel', form: 'rough', carats: 12.4, colorName: 'Pinkish red octahedron', treatment: 'None', origin: 'Hunza', price: 45, unit: 'carat', seller: 'indus', short: 'A sharp octahedral crystal.' },
  { gem: 'Sapphire', form: 'faceted', shape: 'Oval', carats: 2.03, dims: [8.6, 6.9, 4.4], colorName: 'Royal blue', clarity: 'eye-clean', treatment: 'Heated', price: 2900, seller: 'mira', lab: 'GIA', short: 'Rich, even blue.' },
  { gem: 'Emerald', form: 'faceted', shape: 'Emerald', carats: 1.65, dims: [8.2, 6.1, 4.2], colorName: 'Bluish green', clarity: 'slightly-included', treatment: 'Oiled', price: 3800, seller: 'mira', status: 'reserved', lab: 'GRS', short: 'A classic step cut, minor oil.' },
  { gem: 'Garnet', form: 'faceted', shape: 'Round', carats: 2.9, dims: [8.3, 8.3, 5.5], colorName: 'Mandarin orange', colorFamily: 'orange', colorHex: '#D9692B', clarity: 'eye-clean', treatment: 'None', variety: 'Spessartine', price: 620, seller: 'mira', short: 'Glowing orange round.' },
  { gem: 'Peridot', form: 'faceted', shape: 'Marquise', carats: 3.3, dims: [14.1, 7.2, 4.9], colorName: 'Yellowish green', clarity: 'eye-clean', treatment: 'None', price: 380, seller: 'karakoram', status: 'sold', short: 'A long marquise with lively green.' },
  { gem: 'Amethyst', form: 'bead', grams: 58, pieces: 42, colorName: 'Medium purple', clarity: 'included', treatment: 'None', price: 48000, currency: 'PKR', unit: 'lot', seller: 'indus', short: 'A strand of round beads, 8 mm.' },
  { gem: 'Citrine', form: 'parcel', carats: 38.6, pieces: 24, colorName: 'Golden yellow', clarity: 'eye-clean', treatment: 'Heated', price: 12, unit: 'carat', seller: 'mira', short: 'Calibrated mixed shapes for jewelry production.' },
  { gem: 'Tourmaline', form: 'parcel', carats: 14.2, pieces: 30, colorName: 'Pink, calibrated 6 × 4 mm ovals', clarity: 'eye-clean', treatment: 'None', price: 165000, currency: 'PKR', unit: 'lot', seller: 'karakoram', short: 'Matched pink ovals.' },
  { gem: 'Aquamarine', form: 'carving', carats: 28.5, dims: [32, 18, 9], colorName: 'Light blue', treatment: 'None', origin: 'Shigar Valley', price: 640, seller: 'house', short: 'A carved leaf with fine veins.' },
  { gem: 'Aquamarine', form: 'faceted', shape: 'Heart', carats: 2.2, dims: [8.9, 8.8, 5.6], colorName: 'Sky blue', clarity: 'eye-clean', treatment: 'None', origin: 'Shigar Valley', price: 760, seller: 'house', short: 'A symmetrical heart.' },
  { gem: 'Tourmaline', form: 'faceted', shape: 'Baguette', carats: 1.1, dims: [9.6, 4.1, 3.4], colorName: 'Raspberry red', colorFamily: 'red', colorHex: '#B0204E', clarity: 'eye-clean', treatment: 'None', variety: 'Rubellite', price: 410, seller: 'mira', short: 'A slim rubellite baguette.' },
]

export async function deleteSamples(payload: Payload) {
  const counts: Record<string, number> = {}
  // First everything that belongs to sample accounts or sample stones: orders, deals, proofs, notifications…
  const sampleUsers = (
    await payload.find({ collection: 'users', where: { isSample: { equals: true } }, limit: 1000, depth: 0, overrideAccess: true })
  ).docs.map((u) => u.id)
  const sampleStones = (
    await payload.find({ collection: 'stones', where: { isSample: { equals: true } }, limit: 5000, depth: 0, overrideAccess: true })
  ).docs.map((s) => s.id)
  if (sampleUsers.length || sampleStones.length) {
    const orders = await payload.find({
      collection: 'orders',
      where: { or: [{ buyer: { in: sampleUsers } }, { 'items.stone': { in: sampleStones } }] },
      limit: 1000,
      depth: 0,
      overrideAccess: true,
    })
    const orderIds = orders.docs.map((o) => o.id)
    if (orderIds.length) {
      await payload.delete({ collection: 'payment-proofs', where: { order: { in: orderIds } }, overrideAccess: true })
      await payload.delete({ collection: 'deals', where: { order: { in: orderIds } }, overrideAccess: true })
      counts.orders = (await payload.delete({ collection: 'orders', where: { id: { in: orderIds } }, overrideAccess: true })).docs.length
    }
    if (sampleUsers.length) {
      for (const collection of ['notifications', 'saved-searches', 'seller-applications', 'id-documents', 'payout-methods'] as const)
        await payload.delete({
          collection,
          where: collection === 'id-documents' ? { uploadedBy: { in: sampleUsers } } : { user: { in: sampleUsers } },
          overrideAccess: true,
        })
      // Marketplace activity of sample accounts or on sample stones
      const threads = await payload.find({
        collection: 'threads',
        where: { or: [{ buyer: { in: sampleUsers } }, { sellerUser: { in: sampleUsers } }, { stone: { in: sampleStones } }] },
        limit: 5000,
        depth: 0,
        overrideAccess: true,
      })
      const threadIds = threads.docs.map((t) => t.id)
      if (threadIds.length) {
        await payload.delete({ collection: 'messages', where: { thread: { in: threadIds } }, overrideAccess: true })
        await payload.delete({ collection: 'threads', where: { id: { in: threadIds } }, overrideAccess: true })
      }
      await payload.delete({ collection: 'offers', where: { or: [{ buyer: { in: sampleUsers } }, { stone: { in: sampleStones } }] }, overrideAccess: true })
      await payload.delete({ collection: 'reviews', where: { or: [{ author: { in: sampleUsers } }, { buyer: { in: sampleUsers } }] }, overrideAccess: true })
      await payload.delete({ collection: 'payouts', where: { sellerUser: { in: sampleUsers } }, overrideAccess: true })
      await payload.delete({ collection: 'reports', where: { reporter: { in: sampleUsers } }, overrideAccess: true })
    }
  }
  for (const collection of ['stones', 'seller-profiles', 'users'] as const) {
    const res = await payload.delete({
      collection,
      where: { isSample: { equals: true } },
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    counts[collection] = res.docs.length
  }
  return counts
}

export async function seedSamples(payload: Payload) {
  const ids = await seedCatalog(payload)
  await deleteSamples(payload)

  const sellerIds: Record<string, number> = { house: ids.houseId }
  for (const s of SELLERS) {
    const user = await payload.create({
      collection: 'users',
      overrideAccess: true,
      disableVerificationEmail: true,
      data: {
        name: `${s.shopName} (sample)`,
        email: `sample-${s.key}@baltoro.test`,
        password: randomBytes(18).toString('base64url'),
        roles: ['buyer', 'seller'],
        accountStatus: 'active',
        isSample: true,
        _verified: true,
      },
    })
    const profile = await payload.create({
      collection: 'seller-profiles',
      overrideAccess: true,
      data: {
        shopName: s.shopName,
        slug: s.key === 'mira' ? 'atelier-mira-gems' : s.shopName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        tagline: s.tagline,
        status: 'active',
        level: s.level,
        verified: true,
        verifiedAt: new Date().toISOString(),
        location: { city: s.city, country: s.country },
        user: user.id,
        isSample: true,
      },
    })
    await payload.update({ collection: 'users', id: user.id, overrideAccess: true, data: { sellerProfile: profile.id } })
    sellerIds[s.key] = profile.id
  }

  // Oldest first, so the first stones in the list appear as the newest arrivals
  for (const s of [...STONES].reverse()) {
    await payload.create({
      collection: 'stones',
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: {
        status: s.status ?? 'live',
        seller: sellerIds[s.seller],
        gemType: ids.gem[s.gem],
        variety: s.variety,
        form: s.form,
        shape: s.shape ? ids.shape[s.shape] : undefined,
        carats: s.carats,
        grams: s.grams,
        pieces: s.pieces,
        dimensions: s.dims ? { length: s.dims[0], width: s.dims[1], depth: s.dims[2] } : undefined,
        colorName: s.colorName,
        colorHex: s.colorHex,
        colorFamily: s.colorFamily as never,
        clarity: s.clarity,
        nature: 'natural',
        treatment: ids.treatment[s.treatment],
        origin: s.origin ? ids.origin[s.origin] : undefined,
        originCountry: s.originCountry,
        currency: s.currency ?? 'USD',
        pricingUnit: s.unit ?? 'stone',
        price: s.price !== undefined ? Math.round(s.price * 100) : undefined,
        priceOnRequest: Boolean(s.onRequest),
        lab: s.lab ? ids.lab[s.lab] : undefined,
        reportNumber: s.lab ? 'SAMPLE-0000' : undefined,
        inspection: s.verified ? { verified: true, date: new Date().toISOString() } : undefined,
        shortDescription: s.short,
        shipsFrom: {
          country: s.seller === 'mira' ? 'Thailand' : 'Pakistan',
          city: SELLERS.find((x) => x.key === s.seller)?.city,
        },
        newArrival: true,
        isSample: true,
      },
    })
  }
  return { stones: STONES.length, sellers: SELLERS.length }
}
