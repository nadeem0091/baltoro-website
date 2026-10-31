import type { Payload } from 'payload'

import { deadlines, payout } from '@/domain/deal'
import { formatMoney, toMinor } from '@/domain/money'
import { audit } from '@/lib/audit'
import { commissionFor } from '@/lib/marketplace/listings'
import { acceptedOfferPrice } from '@/lib/marketplace/conversations'
import { maxSuffix, nextCounter } from '@/lib/counters'
import { getRates } from '@/lib/currency'
import { allTiers, tierOf, tradeUnitPrice } from '@/lib/trade/pricing'
import type { Order, SellerProfile, Stone, User } from '@/payload-types'

import { DealError } from './deal-service'
import { notifyTeam, notifyUser } from './notify'

export type Address = {
  name: string
  line1: string
  line2?: string
  city: string
  region?: string
  postalCode?: string
  country: string // ISO code, e.g. US
  phone: string
}

/** Price of one listing in minor units, from the server's copy of the stone. Never from the browser. */
export function linePrice(s: Pick<Stone, 'price' | 'pricingUnit' | 'carats' | 'grams'>): number | null {
  if (typeof s.price !== 'number') return null
  switch (s.pricingUnit) {
    case 'carat':
      return s.carats ? Math.round(s.price * s.carats) : null
    case 'gram':
      return s.grams ? Math.round(s.price * s.grams) : null
    case 'kg':
      return s.grams ? Math.round((s.price * s.grams) / 1000) : null
    default:
      return s.price
  }
}

/** Insured shipping from the owner's table; null when nothing matches (the buyer gets a quote). */
export function shippingFeeUsd(
  rows: { countries: string; upToValueUsd?: number | null; feeUsd: number }[],
  country: string,
  valueUsd: number,
): number | null {
  const c = country.trim().toUpperCase()
  for (const r of rows) {
    const list = r.countries.split(',').map((x) => x.trim().toUpperCase())
    if (!list.includes(c) && !list.includes('*')) continue
    if (typeof r.upToValueUsd === 'number' && valueUsd > r.upToValueUsd) continue
    return r.feeUsd
  }
  return null
}

const relId = (v: unknown): number | null =>
  v && typeof v === 'object' ? ((v as { id: number }).id ?? null) : typeof v === 'number' ? v : null

async function nextNumber(payload: Payload, now: Date) {
  const year = now.getUTCFullYear()
  const n = await nextCounter(payload, `order-${year}`, async () => {
    const existing = await payload.find({
      collection: 'orders',
      where: { orderNumber: { like: `BAL-${year}-` } },
      limit: 10000,
      depth: 0,
      select: { orderNumber: true },
      overrideAccess: true,
    })
    return maxSuffix(existing.docs.map((d) => d.orderNumber))
  })
  return `BAL-${year}-${String(n).padStart(5, '0')}`
}

/**
 * Creates one order per currency, split into one deal per seller (spec 8),
 * and reserves the stones atomically. Throws DealError with a message the
 * buyer can read if anything is no longer possible.
 */
export async function checkout(
  payload: Payload,
  { user, stoneIds, address, now = new Date() }: { user: User; stoneIds: number[]; address: Address; now?: Date },
): Promise<Order[]> {
  if (!user._verified) throw new DealError('Please confirm your email address before buying.')
  if (user.accountStatus && user.accountStatus !== 'active') throw new DealError('Your account cannot place orders.')
  const ids = [...new Set(stoneIds)].filter((n) => Number.isInteger(n)).slice(0, 30)
  if (!ids.length) throw new DealError('Your bag is empty.')

  const settings = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
  const rates = await getRates(payload)
  const found = await payload.find({
    collection: 'stones',
    where: { id: { in: ids } },
    depth: 1,
    limit: ids.length,
    overrideAccess: true,
  })
  if (found.docs.length !== ids.length) throw new DealError('One of these stones is no longer available.')

  // Accepted offers: the buyer pays the agreed price within the checkout window (spec 8)
  const offerPrices = new Map<number, { offerId: number; price: number }>()
  for (const s of found.docs) {
    const o = await acceptedOfferPrice(payload, user.id, s.id, now)
    if (o) offerPrices.set(s.id, o)
  }
  // Approved trade buyers pay their tier's trade price (computed here, never sent from the browser)
  const tiers = await allTiers(payload)
  const tier = tierOf(user, tiers)
  const tradeUnit = (s: Stone) => tradeUnitPrice(s, tier, tiers)
  const tradeLine = (s: Stone) => {
    const unit = tradeUnit(s)
    return unit === null ? null : linePrice({ ...s, price: unit })
  }
  // The buyer always pays the lowest price they are entitled to: agreed (offer or quote), trade, or listed
  const priceOf = (s: Stone) => {
    const options = [offerPrices.get(s.id)?.price, tradeLine(s), linePrice(s)].filter((n): n is number => typeof n === 'number')
    return options.length ? Math.min(...options) : null
  }

  for (const s of found.docs) {
    const seller = s.seller as SellerProfile
    if (s.status !== 'live') throw new DealError(`${s.title} is no longer available.`)
    if (s.nature === 'imitation') throw new DealError(`${s.title} cannot be sold.`)
    if (s.trade?.tradeOnly && !tier) throw new DealError(`${s.title} is for trade buyers only.`)
    if ((s.priceOnRequest && !offerPrices.has(s.id)) || priceOf(s) === null)
      throw new DealError(`${s.title} is priced on request. Please message us.`)
    if (!seller?.isHouse && !settings.marketplaceCheckout)
      throw new DealError(`${s.title} is sold by ${seller?.shopName}. Buying from verified sellers opens soon; message us meanwhile.`)
    if (relId(s.sellerUser) === user.id) throw new DealError('You cannot buy your own stone.')
  }

  // One order per currency
  const byCurrency = new Map<string, Stone[]>()
  for (const s of found.docs) byCurrency.set(s.currency, [...(byCurrency.get(s.currency) ?? []), s])

  const orders: Order[] = []
  for (const [currency, stones] of byCurrency) {
    const groupIds = stones.map((s) => s.id)
    // Reserve atomically: only stones still live are taken
    const reserved = await payload.update({
      collection: 'stones',
      where: { and: [{ id: { in: groupIds } }, { status: { equals: 'live' } }] },
      data: { status: 'reserved' },
      overrideAccess: true,
    })
    if (reserved.docs.length !== groupIds.length) {
      const got = reserved.docs.map((d) => d.id)
      if (got.length)
        await payload.update({ collection: 'stones', where: { id: { in: got } }, data: { status: 'live' }, overrideAccess: true })
      throw new DealError('Someone reserved one of these stones a moment ago. Please check your bag.')
    }

    try {
      const orderNumber = await nextNumber(payload, now)
      const placed = deadlines(
        { reservationHours: settings.reservationHours, shipDeadlineDays: settings.shipDeadlineDays, inspectionDays: settings.inspectionDays },
        { placedAt: now.getTime() },
      )
      const bySeller = new Map<number, Stone[]>()
      for (const s of stones) {
        const sid = relId(s.seller)!
        bySeller.set(sid, [...(bySeller.get(sid) ?? []), s])
      }

      const dealDrafts = await Promise.all([...bySeller.values()].map(async (group) => {
        const seller = group[0].seller as SellerProfile
        const items = group.map((s) => {
          const total = priceOf(s)!
          // Say on the order which price applied
          const source = total === offerPrices.get(s.id)?.price ? 'agreed' : total === tradeLine(s) && total !== linePrice(s) ? 'trade' : 'listed'
          return {
            stone: s.id,
            sku: s.sku ?? '',
            title: (s.title ?? '') + (source === 'agreed' ? ' (agreed price)' : source === 'trade' ? ' (trade price)' : ''),
            unit: source === 'agreed' ? 'stone' : s.pricingUnit,
            quantity: 1,
            unitPrice: source === 'agreed' ? total : source === 'trade' ? tradeUnit(s)! : (s.price ?? 0),
            lineTotal: total,
          }
        })
        const subtotal = items.reduce((n, i) => n + i.lineTotal, 0)
        let shippingFee = 0
        let quoted = true
        if (seller.isHouse || !settings.allowRouteB || seller.level !== 'trusted') {
          // BALTORO ships (house stones, and Route A): fee from the owner's table, in this currency
          const valueUsd = currency === 'USD' ? subtotal / 100 : subtotal / 100 / (rates[currency] || Infinity)
          const feeUsd = shippingFeeUsd(settings.shippingFees ?? [], address.country, valueUsd)
          if (feeUsd === null) quoted = false
          else shippingFee = currency === 'USD' ? toMinor(feeUsd) : Math.round(toMinor(feeUsd) * (rates[currency] ?? 0))
        }
        // Commission per line (rules can differ by form), summed for the deal
        let commission = 0
        if (!seller.isHouse) {
          for (const s of group) commission += payout(priceOf(s)!, await commissionFor(payload, seller, s.form)).commission
        }
        const money = { commission, payout: Math.max(0, subtotal - commission) }
        return {
          seller,
          items,
          subtotal,
          shippingFee,
          quoted,
          commission: money.commission,
          payoutDue: money.payout,
          route: seller.isHouse ? null : settings.allowRouteB && seller.level === 'trusted' ? ('B' as const) : ('A' as const),
        }
      }))

      const subtotal = dealDrafts.reduce((n, d) => n + d.subtotal, 0)
      const shippingFee = dealDrafts.reduce((n, d) => n + d.shippingFee, 0)
      const allQuoted = dealDrafts.every((d) => d.quoted)
      const status = allQuoted ? 'awaiting_payment' : 'awaiting_quote'
      const entry = { at: now.toISOString(), action: 'placed', to: status, by: `buyer:${user.id}` }

      const order = await payload.create({
        collection: 'orders',
        overrideAccess: true,
        data: {
          orderNumber,
          status,
          buyer: user.id,
          currency,
          items: dealDrafts.flatMap((d) => d.items),
          subtotal,
          shippingFee,
          shippingQuoted: allQuoted,
          total: subtotal + shippingFee,
          shippingAddress: address,
          reservedUntil: new Date(placed.reservedUntil!).toISOString(),
          timeline: [entry],
        },
      })

      const dealIds: number[] = []
      for (const [i, d] of dealDrafts.entries()) {
        const deal = await payload.create({
          collection: 'deals',
          overrideAccess: true,
          data: {
            dealNumber: `${orderNumber}-${i + 1}`,
            status: d.quoted ? 'awaiting_payment' : 'awaiting_quote',
            order: order.id,
            buyer: user.id,
            seller: d.seller.id,
            sellerUser: relId(d.seller.user),
            isHouse: Boolean(d.seller.isHouse),
            route: d.route,
            currency,
            items: d.items,
            subtotal: d.subtotal,
            shippingFee: d.shippingFee,
            total: d.subtotal + d.shippingFee,
            commission: d.commission,
            payoutDue: d.payoutDue,
            shippingAddress: address,
            timeline: [entry],
          },
        })
        dealIds.push(deal.id)
      }
      const saved = await payload.update({ collection: 'orders', id: order.id, data: { deals: dealIds }, overrideAccess: true })
      for (const s of stones) {
        const o = offerPrices.get(s.id)
        if (o) await payload.update({ collection: 'offers', id: o.offerId, data: { status: 'purchased' }, overrideAccess: true })
      }
      orders.push(saved as Order)

      await audit(payload, undefined, {
        summary: `Order ${orderNumber} placed: ${formatMoney(subtotal + shippingFee, currency)} (${status})`,
        collectionSlug: 'orders',
        documentId: order.id,
        field: 'status',
        after: status,
        actorLabel: `buyer (user ${user.id})`,
      })
      await notifyUser(payload, user.id, {
        type: 'order.placed',
        title: `Order ${orderNumber} received`,
        lines: allQuoted
          ? [
              `Your total is ${formatMoney(subtotal + shippingFee, currency)}.`,
              `The stones are reserved for you for ${settings.reservationHours} hours. Payment details are on your order page.`,
            ]
          : ['We will send your insured shipping quote shortly. The stones are reserved for you meanwhile.'],
        link: `/account/orders/${orderNumber}`,
        linkLabel: 'View your order',
      })
      await notifyTeam(payload, {
        type: 'team.order',
        title: `New order ${orderNumber}`,
        lines: [
          `${formatMoney(subtotal + shippingFee, currency)} from ${user.name}.`,
          allQuoted ? 'Waiting for payment.' : 'Please set the insured shipping cost (no fee rule matched).',
        ],
        link: `/admin/collections/orders/${order.id}`,
        linkLabel: 'Open the order',
      })
    } catch (e) {
      // Give the stones back if anything after reserving failed
      await payload.update({
        collection: 'stones',
        where: { and: [{ id: { in: groupIds } }, { status: { equals: 'reserved' } }] },
        data: { status: 'live' },
        overrideAccess: true,
      })
      throw e
    }
  }
  return orders
}
