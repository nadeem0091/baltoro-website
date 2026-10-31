import type { Payload } from 'payload'

import { isTradeUser } from '@/access'
import type { SellerProfile, Stone, TradeTier, User } from '@/payload-types'

/**
 * Trade prices (spec 10). Computed only on the server, only for approved
 * trade buyers, and never sent anywhere public.
 */

export type Tier = { id: number; name: string; rank: number; houseDiscountPercent: number | null }

const relId = (v: unknown): number | null =>
  v && typeof v === 'object' ? ((v as { id: number }).id ?? null) : typeof v === 'number' ? v : null

export async function allTiers(payload: Payload): Promise<Tier[]> {
  const res = await payload.find({ collection: 'trade-tiers', depth: 0, limit: 50, sort: 'rank', overrideAccess: true, pagination: false })
  return (res.docs as TradeTier[]).map((t) => ({ id: t.id, name: t.name, rank: t.rank, houseDiscountPercent: t.houseDiscountPercent ?? null }))
}

/** The trade tier of this user, or null when they are not an approved trade buyer. */
export function tierOf(user: User | null | undefined, tiers: Tier[]): Tier | null {
  if (!user || !isTradeUser({ ...user, collection: 'users' })) return null
  const id = relId(user.tradeTier)
  return tiers.find((t) => t.id === id) ?? tiers[0] ?? null
}

/**
 * The best trade price per unit for this tier: the stone's price for this tier
 * or any lower tier, whichever is lowest. For BALTORO's own stones with no trade
 * price, the tier's house discount applies. Null when there is none, or it is
 * not lower than the listed price.
 */
export function tradeUnitPrice(
  stone: Pick<Stone, 'price' | 'priceOnRequest' | 'trade'> & { seller?: Stone['seller'] },
  tier: Tier | null,
  tiers: Tier[],
): number | null {
  if (!tier) return null
  const eligible = new Set(tiers.filter((t) => t.rank <= tier.rank).map((t) => t.id))
  const explicit = (stone.trade?.prices ?? [])
    .filter((p) => eligible.has(relId(p.tier) ?? -1) && typeof p.price === 'number')
    .map((p) => p.price as number)
  let best = explicit.length ? Math.min(...explicit) : null
  const isHouse = Boolean((stone.seller as SellerProfile | null)?.isHouse)
  if (best === null && isHouse && tier.houseDiscountPercent && typeof stone.price === 'number' && !stone.priceOnRequest)
    best = Math.round((stone.price * (100 - tier.houseDiscountPercent)) / 100)
  if (best === null) return null
  if (typeof stone.price === 'number' && !stone.priceOnRequest && best >= stone.price) return null
  return best
}
