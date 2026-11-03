import 'server-only'

import type { Payload, Where } from 'payload'

import { label as dealLabel, type DealState } from '@/domain/deal'
import { stoneHref } from '@/lib/links'
import type { Deal, GemType, Media, Offer, Payout, Review, SellerProfile, Stone, Thread, User } from '@/payload-types'

/**
 * Safe views for the marketplace parts of the account area (CLAUDE.md:
 * never send raw Payload documents to the browser). Reads run AS the
 * signed-in user (overrideAccess: false) wherever the data is theirs, so
 * Payload's access rules decide what comes back.
 */

const asUser = (user: User) => ({ overrideAccess: false as const, user: { ...user, collection: 'users' as const } })
const relId = (v: unknown): number | null =>
  v && typeof v === 'object' ? ((v as { id: number }).id ?? null) : typeof v === 'number' ? v : null
/** Rows of my own shop. The access rules already limit what comes back; this picks the seller side. */
const mine = (user: User): Where => ({ seller: { equals: relId(user.sellerProfile) ?? -1 } })
const obj = <T>(v: unknown): T | null => (v && typeof v === 'object' ? (v as T) : null)

// ── Stones referenced from offers, threads, deals ────────────────────

export type StoneRef = {
  id: number
  title: string
  sku: string
  href: string | null
  image: string | null
  color: string
  price: { minor: number; currency: string; unit: string } | null
  status: string
}

/** Public facts only: title, SKU, public price, cover photo. Never minimum offers or trade prices. */
export async function stoneRefs(payload: Payload, ids: number[]): Promise<Map<number, StoneRef>> {
  const out = new Map<number, StoneRef>()
  const unique = [...new Set(ids)].filter(Boolean)
  if (!unique.length) return out
  const res = await payload.find({
    collection: 'stones',
    where: { id: { in: unique } },
    depth: 1,
    limit: unique.length,
    overrideAccess: true,
    select: { title: true, sku: true, slug: true, gemType: true, images: true, price: true, currency: true, pricingUnit: true, status: true, priceOnRequest: true },
    populate: { 'gem-types': { slug: true, urlGem: true, color: true }, media: { url: true } },
  })
  for (const s of res.docs as Stone[]) {
    const gem = obj<GemType>(s.gemType)
    const cover = obj<Media>(s.images?.[0])
    const isPublic = ['live', 'reserved', 'sold'].includes(s.status)
    out.set(s.id, {
      id: s.id,
      title: s.title ?? s.sku ?? 'Stone',
      sku: s.sku ?? '',
      href: isPublic && gem?.slug && s.slug ? stoneHref({ slug: s.slug, gem: { slug: gem.slug, urlSlug: gem.urlGem } }) : null,
      image: cover?.url ?? null,
      color: gem?.color ?? '#C6A15B',
      price: typeof s.price === 'number' && !s.priceOnRequest ? { minor: s.price, currency: s.currency, unit: s.pricingUnit } : null,
      status: s.status,
    })
  }
  return out
}

// ── Messages ─────────────────────────────────────────────────────────

export type MessageView = {
  id: number
  mine: boolean
  role: 'buyer' | 'seller' | 'staff'
  body: string
  masked: boolean
  at: string
  attachments: { url: string; kind: 'image' | 'video' }[]
}

export type ThreadView = {
  id: number
  subject: string
  role: 'buyer' | 'seller'
  counterpart: string
  stone: StoneRef | null
  lastMessageAt: string | null
  preview: string
  unread: boolean
}

const isStaff = (u: User) => Boolean(u.roles?.some((r) => r === 'owner' || r === 'staff'))

/** Threads this person takes part in. BALTORO staff answer for BALTORO's own stones. */
function participantWhere(user: User): Where {
  const or: Where[] = [{ buyer: { equals: user.id } }, { sellerUser: { equals: user.id } }]
  if (isStaff(user)) or.push({ 'seller.isHouse': { equals: true } })
  return { or }
}

function roleIn(thread: Thread, user: User): 'buyer' | 'seller' | null {
  if (relId(thread.buyer) === user.id) return 'buyer'
  if (relId(thread.sellerUser) === user.id) return 'seller'
  if (isStaff(user) && obj<SellerProfile>(thread.seller)?.isHouse) return 'seller'
  return null
}

export async function myThreads(payload: Payload, user: User, limit = 100): Promise<ThreadView[]> {
  const res = await payload.find({
    collection: 'threads',
    ...asUser(user),
    where: participantWhere(user),
    depth: 1,
    limit,
    sort: '-lastMessageAt',
    populate: { 'seller-profiles': { shopName: true, isHouse: true }, users: { name: true }, stones: { title: true } },
  })
  const threads = res.docs as Thread[]
  const stones = await stoneRefs(payload, threads.map((t) => relId(t.stone)!).filter(Boolean))
  return threads.map((t) => {
    const role = roleIn(t, user) ?? 'buyer'
    const seenAt = role === 'buyer' ? t.read?.buyerAt : t.read?.sellerAt
    return {
      id: t.id,
      subject: t.subject,
      role,
      counterpart: role === 'buyer' ? (obj<SellerProfile>(t.seller)?.shopName ?? 'Seller') : (obj<User>(t.buyer)?.name?.split(' ')[0] ?? 'Buyer'),
      stone: stones.get(relId(t.stone) ?? 0) ?? null,
      lastMessageAt: t.lastMessageAt ?? null,
      preview: t.lastPreview ?? '',
      unread: Boolean(t.lastMessageAt && (!seenAt || new Date(t.lastMessageAt) > new Date(seenAt))),
    }
  })
}

export async function unreadThreads(payload: Payload, user: User) {
  return (await myThreads(payload, user, 200)).filter((t) => t.unread).length
}

/** The thread header, or null when this user is not part of it. */
export async function threadFor(payload: Payload, user: User, threadId: number): Promise<ThreadView | null> {
  const res = await payload.find({
    collection: 'threads',
    ...asUser(user),
    where: { and: [{ id: { equals: threadId } }, participantWhere(user)] },
    depth: 1,
    limit: 1,
    populate: { 'seller-profiles': { shopName: true, isHouse: true }, users: { name: true }, stones: { title: true } },
  })
  const t = res.docs[0] as Thread | undefined
  if (!t) return null
  const role = roleIn(t, user)
  if (!role) return null
  const stones = await stoneRefs(payload, [relId(t.stone)!].filter(Boolean))
  return {
    id: t.id,
    subject: t.subject,
    role,
    counterpart: role === 'buyer' ? (obj<SellerProfile>(t.seller)?.shopName ?? 'Seller') : (obj<User>(t.buyer)?.name?.split(' ')[0] ?? 'Buyer'),
    stone: stones.get(relId(t.stone) ?? 0) ?? null,
    lastMessageAt: t.lastMessageAt ?? null,
    preview: '',
    unread: false,
  }
}

export async function threadMessages(payload: Payload, user: User, threadId: number): Promise<MessageView[] | null> {
  if (!(await threadFor(payload, user, threadId))) return null
  const res = await payload.find({
    collection: 'messages',
    ...asUser(user),
    where: { thread: { equals: threadId } },
    limit: 300,
    sort: 'createdAt',
    depth: 0,
    select: { author: true, authorRole: true, body: true, masked: true, createdAt: true, attachments: true },
  })
  // Attachments are private media; this user is a participant (checked above), so load them directly
  const ids = res.docs.flatMap((m) => (m.attachments ?? []).map((a) => relId(a)!)).filter(Boolean)
  const files = new Map<number, Media>()
  if (ids.length) {
    const media = await payload.find({ collection: 'media', where: { id: { in: ids } }, depth: 0, limit: ids.length, overrideAccess: true, select: { url: true, mimeType: true } })
    for (const m of media.docs) files.set(m.id, m as Media)
  }
  return res.docs.map((m) => ({
    id: m.id,
    mine: relId(m.author) === user.id,
    role: (m.authorRole ?? 'buyer') as MessageView['role'],
    body: m.body,
    masked: Boolean(m.masked),
    at: m.createdAt,
    attachments: (m.attachments ?? [])
      .map((a) => files.get(relId(a) ?? 0))
      .filter((a): a is Media => Boolean(a?.url))
      .map((a) => ({ url: a.url!, kind: a.mimeType?.startsWith('video/') ? ('video' as const) : ('image' as const) })),
  }))
}

// ── Offers ───────────────────────────────────────────────────────────

export type OfferView = {
  id: number
  stone: StoneRef | null
  amount: number
  counterAmount: number | null
  acceptedPrice: number | null
  acceptedUntil: string | null
  currency: string
  status: Offer['status']
  message: string | null
  expiresAt: string | null
  createdAt: string
  buyerName?: string
}

async function offers(payload: Payload, user: User, where: Where, withBuyer: boolean): Promise<OfferView[]> {
  const res = await payload.find({ collection: 'offers', ...asUser(user), where, depth: 1, limit: 100, sort: '-createdAt', populate: { users: { name: true }, stones: { title: true } } })
  const stones = await stoneRefs(payload, res.docs.map((o) => relId(o.stone)!))
  return (res.docs as Offer[]).map((o) => ({
    id: o.id,
    stone: stones.get(relId(o.stone) ?? 0) ?? null,
    amount: o.amount,
    counterAmount: o.counterAmount ?? null,
    acceptedPrice: o.acceptedPrice ?? null,
    acceptedUntil: o.acceptedUntil ?? null,
    currency: o.currency,
    status: o.status,
    message: o.message ?? null,
    expiresAt: o.expiresAt ?? null,
    createdAt: o.createdAt,
    ...(withBuyer ? { buyerName: obj<User>(o.buyer)?.name?.split(' ')[0] ?? 'Buyer' } : {}),
  }))
}

export const buyerOffers = (payload: Payload, user: User) => offers(payload, user, { buyer: { equals: user.id } }, false)
export const sellerOffers = (payload: Payload, user: User) => offers(payload, user, mine(user), true)

// ── Seller area ──────────────────────────────────────────────────────

export async function mySellerProfile(payload: Payload, user: User): Promise<SellerProfile | null> {
  const id = relId(user.sellerProfile)
  if (!id || !user.roles?.includes('seller')) return null
  return (await payload.findByID({ collection: 'seller-profiles', id, depth: 1, overrideAccess: true })) as SellerProfile
}

export type ListingRow = {
  id: number
  title: string
  sku: string
  status: Stone['status']
  href: string | null
  image: string | null
  color: string
  price: { minor: number; currency: string; unit: string } | null
  views: number
  note: string | null
  updatedAt: string
}

export async function myListings(payload: Payload, user: User, status?: string[]): Promise<ListingRow[]> {
  const where: Where = mine(user)
  const res = await payload.find({
    collection: 'stones',
    ...asUser(user),
    where: status ? { and: [where, { status: { in: status } }] } : where,
    depth: 1,
    limit: 300,
    sort: '-updatedAt',
    select: { title: true, sku: true, slug: true, status: true, gemType: true, images: true, price: true, currency: true, pricingUnit: true, priceOnRequest: true, stats: true, moderation: true, updatedAt: true },
    populate: { 'gem-types': { slug: true, urlGem: true, color: true }, media: { url: true } },
  })
  return (res.docs as Stone[]).map((s) => {
    const gem = obj<GemType>(s.gemType)
    return {
      id: s.id,
      title: s.title ?? 'Untitled draft',
      sku: s.sku ?? '',
      status: s.status,
      href: ['live', 'reserved', 'sold'].includes(s.status) && gem?.slug && s.slug ? stoneHref({ slug: s.slug, gem: { slug: gem.slug, urlSlug: gem.urlGem } }) : null,
      image: obj<Media>(s.images?.[0])?.url ?? null,
      color: gem?.color ?? '#C6A15B',
      price: typeof s.price === 'number' && !s.priceOnRequest ? { minor: s.price, currency: s.currency, unit: s.pricingUnit } : null,
      views: s.stats?.views ?? 0,
      note: s.moderation?.note ?? null,
      updatedAt: s.updatedAt,
    }
  })
}

/** One of my listings, for the edit wizard. Includes my own private minimum offer (it is mine). */
export async function myListing(payload: Payload, user: User, id: number) {
  const res = await payload.find({
    collection: 'stones',
    ...asUser(user),
    where: { and: [{ id: { equals: id } }, mine(user)] },
    depth: 1,
    limit: 1,
    populate: { media: { url: true, mimeType: true } },
  })
  return (res.docs[0] as Stone | undefined) ?? null
}

export type SellerDealView = {
  id: number
  number: string
  status: DealState
  statusLabel: string
  route: 'A' | 'B' | null
  currency: string
  subtotal: number
  commission: number
  payoutDue: number
  items: { title: string; sku: string }[]
  createdAt: string
  shipBy: string | null
  /** Only on Route B once paid, when the seller ships straight to the buyer */
  shipTo: { name: string; lines: string[] } | null
  tracking: { carrier: string | null; number: string | null } | null
}

export async function sellerDeals(payload: Payload, user: User): Promise<SellerDealView[]> {
  const res = await payload.find({ collection: 'deals', ...asUser(user), where: mine(user), depth: 0, limit: 200, sort: '-createdAt' })
  return (res.docs as Deal[]).map((d) => {
    const a = d.route === 'B' && d.status === 'awaiting_shipment' ? d.shippingAddress : null
    return {
      id: d.id,
      number: d.dealNumber ?? String(d.id),
      status: d.status as DealState,
      statusLabel: dealLabel(d.status as DealState),
      route: (d.route as 'A' | 'B' | null) ?? null,
      currency: d.currency,
      subtotal: d.subtotal ?? 0,
      commission: d.commission ?? 0,
      payoutDue: d.payoutDue ?? 0,
      items: (d.items ?? []).map((i) => ({ title: i.title ?? '', sku: i.sku ?? '' })),
      createdAt: d.createdAt,
      shipBy: d.dates?.shipBy ?? null,
      shipTo: a?.name ? { name: a.name, lines: [a.line1, a.line2, [a.city, a.region, a.postalCode].filter(Boolean).join(', '), a.country, a.phone].filter((l): l is string => Boolean(l)) } : null,
      tracking: d.tracking?.number ? { carrier: d.tracking.carrier ?? null, number: d.tracking.number ?? null } : null,
    }
  })
}

export type EarningsView = {
  pending: { currency: string; amount: number }[]
  paid: { id: number; deal: string; currency: string; gross: number; commission: number; amount: number; method: string | null; reference: string; paidAt: string }[]
}

const IN_PROGRESS: DealState[] = ['paid', 'preparing', 'awaiting_shipment', 'shipped_to_baltoro', 'received_at_baltoro', 'inspected', 'shipped_to_buyer', 'delivered', 'accepted', 'payout_due', 'disputed']

export async function sellerEarnings(payload: Payload, user: User): Promise<EarningsView> {
  const [deals, payouts] = await Promise.all([
    payload.find({ collection: 'deals', ...asUser(user), where: { and: [mine(user), { status: { in: IN_PROGRESS } }] }, depth: 0, limit: 500, select: { currency: true, payoutDue: true } }),
    payload.find({ collection: 'payouts', ...asUser(user), where: mine(user), depth: 1, limit: 200, sort: '-paidAt', populate: { deals: { dealNumber: true } } }),
  ])
  const pending = new Map<string, number>()
  for (const d of deals.docs) pending.set(d.currency, (pending.get(d.currency) ?? 0) + (d.payoutDue ?? 0))
  return {
    pending: [...pending].map(([currency, amount]) => ({ currency, amount })),
    paid: (payouts.docs as Payout[]).map((p) => ({
      id: p.id,
      deal: obj<Deal>(p.deal)?.dealNumber ?? '',
      currency: p.currency,
      gross: p.gross,
      commission: p.commission,
      amount: p.amount,
      method: p.method ?? null,
      reference: p.reference,
      paidAt: p.paidAt,
    })),
  }
}

export async function sellerOverview(payload: Payload, user: User) {
  const [listings, offersOpen, deals, earnings, threads] = await Promise.all([
    myListings(payload, user),
    payload.count({ collection: 'offers', ...asUser(user), where: { and: [mine(user), { status: { equals: 'pending' } }] } }),
    sellerDeals(payload, user),
    sellerEarnings(payload, user),
    myThreads(payload, user),
  ])
  return {
    live: listings.filter((l) => l.status === 'live').length,
    pending: listings.filter((l) => l.status === 'pending' || l.status === 'changes').length,
    views: listings.reduce((n, l) => n + l.views, 0),
    unread: threads.filter((t) => t.role === 'seller' && t.unread).length,
    offers: offersOpen.totalDocs,
    dealsActive: deals.filter((d) => IN_PROGRESS.includes(d.status)).length,
    toShip: deals.filter((d) => d.status === 'awaiting_shipment'),
    earnings,
  }
}

// ── Reviews ──────────────────────────────────────────────────────────

export type ReviewView = {
  id: number
  name: string
  rating: number
  accuracy: number | null
  communication: number | null
  shipping: number | null
  comment: string | null
  reply: string | null
  at: string
}

const toReview = (r: Review): ReviewView => ({
  id: r.id,
  name: r.authorName ?? 'Buyer',
  rating: r.rating,
  accuracy: r.accuracy ?? null,
  communication: r.communication ?? null,
  shipping: r.shipping ?? null,
  comment: r.comment ?? null,
  reply: r.reply ?? null,
  at: r.createdAt,
})

/** Public reviews of a seller (anonymous read: hidden ones never come back). */
export async function sellerReviews(payload: Payload, sellerId: number, limit = 20): Promise<ReviewView[]> {
  const res = await payload.find({
    collection: 'reviews',
    overrideAccess: false,
    where: { and: [{ seller: { equals: sellerId } }, { direction: { equals: 'buyer_to_seller' } }] },
    depth: 0,
    limit,
    sort: '-createdAt',
  })
  return (res.docs as Review[]).map(toReview)
}

/** Which of my deals I can still review, and which I already did. */
export async function myReviewState(payload: Payload, user: User, dealIds: number[]) {
  if (!dealIds.length) return new Set<number>()
  const res = await payload.find({
    collection: 'reviews',
    overrideAccess: true,
    where: { and: [{ deal: { in: dealIds } }, { author: { equals: user.id } }] },
    depth: 0,
    limit: dealIds.length,
    select: { deal: true },
  })
  return new Set(res.docs.map((r) => relId(r.deal)!))
}

// ── Public: directory & storefront ───────────────────────────────────

export type SellerCardView = {
  slug: string
  shopName: string
  tagline: string | null
  city: string | null
  country: string | null
  verified: boolean
  level: string
  rating: number | null
  ratingCount: number
  sales: number
  memberSince: string
  specialties: { name: string; slug: string; color: string }[]
  logo: string | null
  banner: string | null
  about: string | null
  responseHours: number | null
  isSample: boolean
  id: number
}

export function toSellerCard(s: SellerProfile): SellerCardView {
  return {
    id: s.id,
    slug: s.slug,
    shopName: s.shopName,
    tagline: s.tagline ?? null,
    city: s.location?.city ?? null,
    country: s.location?.country ?? null,
    verified: Boolean(s.verified),
    level: s.level ?? 'new',
    rating: s.stats?.ratingAverage ?? null,
    ratingCount: s.stats?.ratingCount ?? 0,
    sales: s.stats?.completedSales ?? 0,
    memberSince: s.verifiedAt ?? s.createdAt,
    specialties: (s.specialties ?? [])
      .map((g) => obj<GemType>(g))
      .filter((g): g is GemType => Boolean(g))
      .map((g) => ({ name: g.name, slug: g.slug, color: g.color })),
    logo: obj<Media>(s.logo)?.url ?? null,
    banner: obj<Media>(s.banner)?.url ?? null,
    about: s.about ?? null,
    responseHours: s.stats?.responseHours ?? null,
    isSample: Boolean(s.isSample),
  }
}

export const SELLER_CARD_SELECT = {
  slug: true,
  shopName: true,
  tagline: true,
  location: true,
  isSample: true,
  verified: true,
  verifiedAt: true,
  level: true,
  stats: true,
  specialties: true,
  logo: true,
  banner: true,
  about: true,
  createdAt: true,
} as const
