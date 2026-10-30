import type { Payload } from 'payload'
import sharp from 'sharp'

/**
 * Automatic fraud checks for listings (spec 9.4). They only raise flags for a
 * human to look at; they never reject anything on their own.
 */

/** 64-bit difference hash ("dHash") of an image: near-identical photos have near-identical hashes. */
export async function dHash(input: Buffer): Promise<string> {
  const { data } = await sharp(input).rotate().greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true })
  let bits = ''
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += data[y * 9 + x] > data[y * 9 + x + 1] ? '1' : '0'
  return BigInt('0b' + bits).toString(16).padStart(16, '0')
}

export function hamming(a: string, b: string): number {
  let x = BigInt('0x' + a) ^ BigInt('0x' + b)
  let n = 0
  while (x) {
    n += Number(x & 1n)
    x >>= 1n
  }
  return n
}

/** Fetches a small copy from Cloudinary and fingerprints it. Null if the image cannot be read. */
export async function hashRemoteImage(url: string): Promise<string | null> {
  try {
    const small = url.includes('res.cloudinary.com') ? url.replace('/upload/', '/upload/c_fill,w_64,h_64,f_png/').replace(/\.\w+$/, '.png') : url
    const res = await fetch(small, { signal: AbortSignal.timeout(20_000) })
    if (!res.ok) return null
    return await dHash(Buffer.from(await res.arrayBuffer()))
  } catch {
    return null
  }
}

export type Flag = { code: string; detail: string }

export async function fraudFlags(payload: Payload, stoneId: number): Promise<Flag[]> {
  const stone = await payload.findByID({ collection: 'stones', id: stoneId, depth: 1, overrideAccess: true })
  const flags: Flag[] = []
  const sellerId = typeof stone.seller === 'object' ? stone.seller?.id : stone.seller

  // 1. Photos that duplicate other sellers' listings
  const images = (stone.images ?? []).filter((m): m is Exclude<typeof m, number> => typeof m === 'object')
  for (const img of images) {
    let hash = img.phash
    if (!hash && img.url) {
      hash = await hashRemoteImage(img.url)
      if (hash) await payload.update({ collection: 'media', id: img.id, data: { phash: hash }, overrideAccess: true })
    }
    if (!hash) continue
    const others = await payload.find({
      collection: 'media',
      where: { and: [{ phash: { exists: true } }, { id: { not_equals: img.id } }] },
      limit: 5000,
      depth: 0,
      select: { phash: true, uploadedBy: true },
      overrideAccess: true,
    })
    const twin = others.docs.find((o) => o.phash && hamming(o.phash, hash!) <= 5)
    if (twin) {
      const used = await payload.find({
        collection: 'stones',
        where: { and: [{ images: { contains: twin.id } }, { seller: { not_equals: sellerId } }] },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      if (used.docs[0]) flags.push({ code: 'duplicate_photo', detail: `A photo looks the same as one on ${used.docs[0].sku}.` })
    }
  }

  // 2. Price far from similar stones (per carat, in USD)
  if (stone.priceUsd && stone.carats && stone.gemType) {
    const gemId = typeof stone.gemType === 'object' ? stone.gemType.id : stone.gemType
    const peers = await payload.find({
      collection: 'stones',
      where: {
        and: [
          { gemType: { equals: gemId } },
          { form: { equals: stone.form } },
          { status: { in: ['live', 'sold'] } },
          { priceUsd: { exists: true } },
          { carats: { greater_than: 0 } },
          { id: { not_equals: stone.id } },
        ],
      },
      limit: 500,
      depth: 0,
      select: { priceUsd: true, carats: true },
      overrideAccess: true,
    })
    const perCt = peers.docs.map((p) => (p.priceUsd ?? 0) / (p.carats ?? 1)).sort((a, b) => a - b)
    if (perCt.length >= 5) {
      const median = perCt[Math.floor(perCt.length / 2)]
      const mine = stone.priceUsd / stone.carats
      if (mine > median * 5) flags.push({ code: 'price_high', detail: 'Price per carat is more than 5× similar stones.' })
      if (mine < median / 5) flags.push({ code: 'price_low', detail: 'Price per carat is less than a fifth of similar stones (possible bait or imitation).' })
    }
  }

  // 3. A brand-new account listing a high-value stone
  const sellerUserId = typeof stone.sellerUser === 'object' ? stone.sellerUser?.id : stone.sellerUser
  if (sellerUserId && (stone.priceUsd ?? 0) >= 500_000) {
    const u = await payload.findByID({ collection: 'users', id: sellerUserId, depth: 0, overrideAccess: true })
    if (u && Date.now() - new Date(u.createdAt).getTime() < 30 * 24 * 3600_000)
      flags.push({ code: 'new_account_high_value', detail: 'Account under 30 days old, stone over $5,000.' })
  }
  return flags
}
