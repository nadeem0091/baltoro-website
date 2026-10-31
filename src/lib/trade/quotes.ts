import type { Payload } from 'payload'

import { isTradeUser } from '@/access'
import { formatMoney, parseMajorInput } from '@/domain/money'
import { audit } from '@/lib/audit'
import { notifyTeam, notifyUser } from '@/lib/commerce/notify'
import { maxSuffix, nextCounter } from '@/lib/counters'
import { MarketplaceError } from '@/lib/marketplace/sellers'
import type { QuoteRequest, SellerProfile, Stone, User } from '@/payload-types'

const relId = (v: unknown): number | null =>
  v && typeof v === 'object' ? ((v as { id: number }).id ?? null) : typeof v === 'number' ? v : null
const isStaff = (u: User) => Boolean(u.roles?.some((r) => r === 'owner' || r === 'staff'))
const asUser = (u: User) => ({ user: { ...u, collection: 'users' as const }, overrideAccess: false as const })

async function nextQuoteNumber(payload: Payload) {
  const year = new Date().getUTCFullYear()
  const n = await nextCounter(payload, `quote-${year}`, async () => {
    const existing = await payload.find({
      collection: 'quote-requests',
      where: { number: { like: `Q-${year}-` } },
      limit: 10000,
      depth: 0,
      select: { number: true },
      overrideAccess: true,
    })
    return maxSuffix(existing.docs.map((d) => d.number))
  })
  return `Q-${year}-${String(n).padStart(5, '0')}`
}

/**
 * A trade buyer asks for prices on several stones (spec 10). The basket is
 * split into one request per seller, so each seller sees only their own part.
 */
export async function requestQuote(
  payload: Payload,
  { user, items, note }: { user: User; items: { stoneId: number; request?: string }[]; note?: string },
): Promise<QuoteRequest[]> {
  if (!isTradeUser({ ...user, collection: 'users' })) throw new MarketplaceError('Quotes are for approved trade buyers.')
  const ids = [...new Set(items.map((i) => i.stoneId))].filter(Number.isInteger).slice(0, 40)
  if (!ids.length) throw new MarketplaceError('Your quote list is empty.')
  // Read as the buyer: only stones they are allowed to see
  const found = await payload.find({
    collection: 'stones',
    ...asUser(user),
    where: { and: [{ id: { in: ids } }, { status: { equals: 'live' } }] },
    depth: 1,
    limit: ids.length,
    select: { sku: true, title: true, seller: true, currency: true, status: true },
    populate: { 'seller-profiles': { isHouse: true, shopName: true } },
  })
  if (!found.docs.length) throw new MarketplaceError('These stones are no longer available.')
  const bySeller = new Map<number, Stone[]>()
  for (const s of found.docs as Stone[]) {
    const sid = relId(s.seller)!
    bySeller.set(sid, [...(bySeller.get(sid) ?? []), s])
  }
  const requestOf = new Map(items.map((i) => [i.stoneId, i.request?.trim().slice(0, 200)]))
  const created: QuoteRequest[] = []
  for (const [sellerId, stones] of bySeller) {
    const seller = (await payload.findByID({ collection: 'seller-profiles', id: sellerId, depth: 0, overrideAccess: true })) as SellerProfile
    if (relId(seller.user) === user.id) continue // never your own stones
    const quote = (await payload.create({
      collection: 'quote-requests',
      overrideAccess: true,
      data: {
        number: await nextQuoteNumber(payload),
        status: 'open',
        buyer: user.id,
        seller: sellerId,
        sellerUser: relId(seller.user),
        isHouse: Boolean(seller.isHouse),
        note: note?.trim().slice(0, 2000) || null,
        items: stones.map((s) => ({ stone: s.id, sku: s.sku ?? '', title: s.title ?? '', request: requestOf.get(s.id) || null, currency: s.currency })),
      },
    })) as QuoteRequest
    created.push(quote)
    const msg = {
      type: 'quote.new',
      title: `Quote request ${quote.number} (${stones.length} ${stones.length === 1 ? 'stone' : 'stones'})`,
      lines: ['A trade buyer asks for your best price. Answer on the quote page.'],
      link: `/account/quotes/${quote.id}`,
      linkLabel: 'Answer the request',
    }
    const to = relId(seller.user)
    if (seller.isHouse || !to) await notifyTeam(payload, msg, { includeStaff: true })
    else await notifyUser(payload, to, msg)
  }
  if (!created.length) throw new MarketplaceError('You cannot request a quote for your own stones.')
  return created
}

/** Who may answer: the stone's seller, or BALTORO staff for BALTORO's own stones. */
function canAnswer(user: User, q: QuoteRequest) {
  return relId(q.sellerUser) === user.id || (Boolean(q.isHouse) && isStaff(user))
}

/**
 * The seller answers with a total price per stone. Each price becomes an
 * accepted offer for that buyer, so checkout charges it automatically.
 */
export async function answerQuote(
  payload: Payload,
  { user, quoteId, prices, reply, validDays = 7 }: { user: User; quoteId: number; prices: Record<string, string>; reply?: string; validDays?: number },
) {
  const q = (await payload.findByID({ collection: 'quote-requests', id: quoteId, depth: 1, overrideAccess: true })) as QuoteRequest
  if (!canAnswer(user, q)) throw new MarketplaceError('Not your quote request to answer.')
  if (q.status !== 'open') throw new MarketplaceError('This request has already been answered.')
  const until = new Date(Date.now() + Math.min(Math.max(validDays, 1), 30) * 24 * 3600_000).toISOString()
  const items = q.items ?? []
  const priced: { index: number; amount: number }[] = []
  for (const [i, item] of items.entries()) {
    const raw = prices[String(i)]?.trim()
    if (!raw) continue
    const amount = parseMajorInput(raw)
    if (amount === null || amount <= 0) throw new MarketplaceError(`Check the price for ${item.title}.`)
    const stone = item.stone as Stone
    if (typeof stone?.price === 'number' && !stone.priceOnRequest && amount > stone.price * 10)
      throw new MarketplaceError(`The price for ${item.title} looks too high. Please check it.`)
    priced.push({ index: i, amount })
  }
  if (!priced.length) throw new MarketplaceError('Enter a price for at least one stone.')

  const buyer = relId(q.buyer)!
  for (const p of priced) {
    const item = items[p.index]
    const stone = item.stone as Stone
    await payload.create({
      collection: 'offers',
      overrideAccess: true,
      data: {
        stone: stone.id,
        buyer,
        seller: relId(q.seller)!,
        sellerUser: relId(q.sellerUser),
        currency: stone.currency,
        amount: p.amount,
        status: 'accepted',
        acceptedPrice: p.amount,
        acceptedUntil: until,
        quote: q.id,
        history: [{ at: new Date().toISOString(), by: q.isHouse ? 'baltoro' : 'seller', event: `quoted (${q.number})`, amount: p.amount }],
      },
    })
  }
  await payload.update({
    collection: 'quote-requests',
    id: q.id,
    overrideAccess: true,
    data: {
      status: 'quoted',
      reply: reply?.trim().slice(0, 2000) || null,
      validUntil: until,
      quotedAt: new Date().toISOString(),
      items: items.map((it, i) => ({
        ...it,
        stone: relId(it.stone)!,
        quotedPrice: priced.find((p) => p.index === i)?.amount ?? null,
      })),
    },
  })
  await audit(payload, undefined, {
    summary: `Quote ${q.number} answered: ${priced.map((p) => formatMoney(p.amount, (items[p.index].stone as Stone).currency)).join(', ')}`,
    collectionSlug: 'quote-requests',
    documentId: q.id,
    field: 'status',
    after: 'quoted',
    actorLabel: `${q.isHouse ? 'staff' : 'seller'} (user ${user.id})`,
  })
  await notifyUser(payload, buyer, {
    type: 'quote.answered',
    title: `Your quote ${q.number} is ready`,
    lines: [`Prices are held for you until ${new Date(until).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}. Add the stones to your bag to buy at these prices.`],
    link: `/account/quotes/${q.id}`,
    linkLabel: 'See the quote',
  })
}

export async function declineQuote(payload: Payload, { user, quoteId, reply }: { user: User; quoteId: number; reply: string }) {
  const q = (await payload.findByID({ collection: 'quote-requests', id: quoteId, depth: 0, overrideAccess: true })) as QuoteRequest
  if (!canAnswer(user, q)) throw new MarketplaceError('Not your quote request to answer.')
  if (q.status !== 'open') throw new MarketplaceError('This request has already been answered.')
  if (!reply.trim()) throw new MarketplaceError('Please write a short note for the buyer.')
  await payload.update({ collection: 'quote-requests', id: q.id, overrideAccess: true, data: { status: 'declined', reply: reply.trim().slice(0, 2000), quotedAt: new Date().toISOString() } })
  await notifyUser(payload, relId(q.buyer)!, {
    type: 'quote.declined',
    title: `Quote ${q.number}: no offer this time`,
    lines: [reply.trim().slice(0, 300)],
    link: `/account/quotes/${q.id}`,
    linkLabel: 'See the request',
  })
}

export async function withdrawQuote(payload: Payload, { user, quoteId }: { user: User; quoteId: number }) {
  const q = (await payload.findByID({ collection: 'quote-requests', id: quoteId, depth: 0, overrideAccess: true })) as QuoteRequest
  if (relId(q.buyer) !== user.id) throw new MarketplaceError('Not your request.')
  if (q.status !== 'open') throw new MarketplaceError('This request has already been answered.')
  await payload.update({ collection: 'quote-requests', id: q.id, overrideAccess: true, data: { status: 'withdrawn' } })
}

/** Trade buyers who chose this gem type hear about new arrivals (spec 10). Run by the alert job. */
export async function tradeArrivalAlerts(payload: Payload, stoneId: number) {
  const stone = await payload.findByID({ collection: 'stones', id: stoneId, depth: 1, overrideAccess: true })
  if (!stone || stone.status !== 'live') return 0
  const gemId = relId(stone.gemType)
  if (!gemId) return 0
  const buyers = await payload.find({
    collection: 'users',
    where: { and: [{ roles: { contains: 'trade' } }, { tradeAlerts: { contains: gemId } }, { accountStatus: { equals: 'active' } }] },
    depth: 0,
    limit: 2000,
    select: { email: true },
    overrideAccess: true,
  })
  const gem = typeof stone.gemType === 'object' ? stone.gemType : null
  for (const b of buyers.docs) {
    if (b.id === relId(stone.sellerUser)) continue
    await notifyUser(payload, b.id, {
      type: 'trade.arrival',
      title: `New for trade: ${stone.title}`,
      lines: [stone.trade?.tradeOnly ? 'Trade-only: not shown in the public collection.' : `New in ${gem?.name ?? 'the collection'}.`],
      link: `/trade/stones/${stone.sku}`,
      linkLabel: 'See trade price',
    })
  }
  return buyers.docs.length
}
