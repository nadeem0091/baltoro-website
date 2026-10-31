import 'server-only'

import type { Payload, Where } from 'payload'

import { CARD_POPULATE } from '@/lib/catalog/queries'
import { SORTS, toWhere, type CatalogFilters } from '@/lib/catalog/filters'
import { STONE_CARD_SELECT, toStoneCardView, type StoneCardView } from '@/lib/views/stone'
import type { Stone, User } from '@/payload-types'

import { allTiers, tierOf, tradeUnitPrice, type Tier } from './pricing'

/**
 * The trade catalog (spec 10), for approved trade buyers only. Visibility is
 * decided by Payload's access rules as this user (so trade-only stones appear);
 * trade prices are then computed on the server for this user's tier. Only that
 * one computed price ever reaches the page; other tiers' prices never do.
 */

export type TradeRow = StoneCardView & {
  tradeOnly: boolean
  moq: number | null
  trade: { minor: number; currency: string; unit: string } | null
}

export type TradeContext = { tier: Tier; tiers: Tier[] }

export async function tradeContext(payload: Payload, user: User | null): Promise<TradeContext | null> {
  if (!user) return null
  const tiers = await allTiers(payload)
  const tier = tierOf(user, tiers)
  return tier ? { tier, tiers } : null
}

async function withTradePrices(payload: Payload, ctx: TradeContext, docs: Stone[]): Promise<TradeRow[]> {
  if (!docs.length) return []
  // Private trade fields, read on the server only
  const priv = await payload.find({
    collection: 'stones',
    where: { id: { in: docs.map((d) => d.id) } },
    depth: 0,
    limit: docs.length,
    overrideAccess: true,
    select: { trade: true, price: true, priceOnRequest: true, seller: true },
    populate: { 'seller-profiles': { isHouse: true } },
  })
  const byId = new Map(priv.docs.map((d) => [d.id, d as Stone]))
  const rows: TradeRow[] = []
  for (const d of docs) {
    const view = toStoneCardView(d)
    const p = byId.get(d.id)
    if (!view || !p) continue
    const unit = tradeUnitPrice({ ...p, seller: d.seller }, ctx.tier, ctx.tiers)
    rows.push({
      ...view,
      tradeOnly: Boolean(p.trade?.tradeOnly),
      moq: p.trade?.moq ?? null,
      trade: unit === null ? null : { minor: unit, currency: d.currency, unit: d.pricingUnit },
    })
  }
  return rows
}

export async function tradeCatalog(payload: Payload, user: User, ctx: TradeContext, filters: CatalogFilters, limit = 500) {
  const res = await payload.find({
    collection: 'stones',
    overrideAccess: false,
    user: { ...user, collection: 'users' },
    where: toWhere(filters),
    sort: [...SORTS[filters.sort].sort],
    depth: 1,
    limit,
    select: { ...STONE_CARD_SELECT, sku: true },
    populate: CARD_POPULATE,
  })
  return { rows: await withTradePrices(payload, ctx, res.docs as Stone[]), total: res.totalDocs }
}

export async function tradeStone(payload: Payload, user: User, ctx: TradeContext, sku: string) {
  const where: Where = { and: [{ sku: { equals: sku } }, { status: { in: ['live', 'reserved', 'sold'] } }] }
  const res = await payload.find({
    collection: 'stones',
    overrideAccess: false,
    user: { ...user, collection: 'users' },
    where,
    depth: 1,
    limit: 1,
    select: { ...STONE_CARD_SELECT, sku: true, images: true, shortDescription: true, treatmentNotes: true },
    populate: CARD_POPULATE,
  })
  const doc = res.docs[0] as Stone | undefined
  if (!doc) return null
  const [row] = await withTradePrices(payload, ctx, [doc])
  if (!row) return null
  const images = (doc.images ?? [])
    .map((m) => (m && typeof m === 'object' && m.url ? { url: m.url, alt: m.alt || row.title } : null))
    .filter((m): m is { url: string; alt: string } => m !== null)
  return { ...row, images, description: doc.shortDescription ?? null, treatmentNotes: doc.treatmentNotes ?? null }
}

/** Trade price per stone for checkout and the bag (server only). */
export async function tradeLinePrices(payload: Payload, user: User | null, stoneIds: number[]): Promise<Map<number, number>> {
  const out = new Map<number, number>()
  const ctx = await tradeContext(payload, user)
  if (!ctx || !stoneIds.length) return out
  const res = await payload.find({
    collection: 'stones',
    where: { id: { in: stoneIds } },
    depth: 1,
    limit: stoneIds.length,
    overrideAccess: true,
    select: { trade: true, price: true, priceOnRequest: true, seller: true, pricingUnit: true, carats: true, grams: true },
    populate: { 'seller-profiles': { isHouse: true } },
  })
  const { linePrice } = await import('@/lib/commerce/checkout')
  for (const s of res.docs as Stone[]) {
    const unit = tradeUnitPrice(s, ctx.tier, ctx.tiers)
    if (unit === null) continue
    const line = linePrice({ ...s, price: unit })
    if (line !== null) out.set(s.id, line)
  }
  return out
}
