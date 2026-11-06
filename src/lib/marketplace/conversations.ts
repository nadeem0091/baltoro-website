import type { Payload } from 'payload'

import { maskContacts } from '@/domain/masking'
import { formatMoney, toMinor } from '@/domain/money'
import { audit } from '@/lib/audit'
import { notifyTeam, notifyUser } from '@/lib/commerce/notify'
import type { Offer, SellerProfile, Stone, User } from '@/payload-types'
import { medianReplyHours } from '@/domain/response-time'

import { MarketplaceError } from './sellers'

const relId = (v: unknown): number | null =>
  v && typeof v === 'object' ? ((v as { id: number }).id ?? null) : typeof v === 'number' ? v : null

const isStaff = (u: User) => Boolean(u.roles?.some((r) => r === 'owner' || r === 'staff'))
const DIGEST_MS = 15 * 60_000

// ── Messages ─────────────────────────────────────────────────────────

/** Opens (or finds) the buyer ↔ seller thread about a stone. */
export async function openThread(payload: Payload, { buyer, stoneSku }: { buyer: User; stoneSku: string }) {
  if (!buyer._verified) throw new MarketplaceError('Please confirm your email address before sending messages.')
  const res = await payload.find({
    collection: 'stones',
    where: { and: [{ sku: { equals: stoneSku } }, { status: { in: ['live', 'reserved', 'sold'] } }] },
    depth: 1,
    limit: 1,
    overrideAccess: false,
  })
  const stone = res.docs[0] as Stone | undefined
  if (!stone) throw new MarketplaceError('Stone not found.')
  const seller = stone.seller as SellerProfile
  // The public read above hides who owns the shop; look it up on the server
  const owner = await payload.findByID({ collection: 'seller-profiles', id: seller.id, depth: 0, overrideAccess: true, select: { user: true } })
  const sellerUser = relId(owner.user)
  if (sellerUser === buyer.id) throw new MarketplaceError('This is your own stone.')
  const existing = await payload.find({
    collection: 'threads',
    where: { and: [{ buyer: { equals: buyer.id } }, { stone: { equals: stone.id } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.docs[0]) return existing.docs[0]
  return payload.create({
    collection: 'threads',
    overrideAccess: true,
    data: {
      subject: `${stone.title} (${stone.sku})`,
      stone: stone.id,
      buyer: buyer.id,
      seller: seller.id,
      sellerUser,
      lastMessageAt: new Date().toISOString(),
    },
  })
}

/** Has money already changed hands between this buyer and seller? Then contacts are no longer masked. */
async function paidDealBetween(payload: Payload, buyerId: number, sellerId: number) {
  const res = await payload.count({
    collection: 'deals',
    where: {
      and: [
        { buyer: { equals: buyerId } },
        { seller: { equals: sellerId } },
        { status: { not_in: ['awaiting_quote', 'awaiting_payment', 'payment_review', 'cancelled'] } },
      ],
    },
    overrideAccess: true,
  })
  return res.totalDocs > 0
}

export async function sendMessage(
  payload: Payload,
  { user, threadId, body, attachments = [] }: { user: User; threadId: number; body: string; attachments?: number[] },
) {
  const text = body.trim().slice(0, 4000)
  if (!text && !attachments.length) throw new MarketplaceError('Write a message first.')
  const thread = await payload.findByID({ collection: 'threads', id: threadId, depth: 0, overrideAccess: true })
  const buyerId = relId(thread.buyer)!
  const sellerUserId = relId(thread.sellerUser)
  const role = user.id === buyerId ? 'buyer' : user.id === sellerUserId ? 'seller' : isStaff(user) ? 'staff' : null
  if (!role) throw new MarketplaceError('You are not part of this conversation.')
  if (attachments.length) {
    const owned = await payload.count({ collection: 'media', where: { and: [{ id: { in: attachments } }, { uploadedBy: { equals: user.id } }] }, overrideAccess: true })
    if (owned.totalDocs !== attachments.length) throw new MarketplaceError('One of the files is not yours.')
  }

  const settings = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
  const mustMask = settings.maskContacts !== false && role !== 'staff' && !(await paidDealBetween(payload, buyerId, relId(thread.seller)!))
  const masked = mustMask ? maskContacts(text) : { text, masked: false }

  const message = await payload.create({
    collection: 'messages',
    overrideAccess: true,
    data: {
      thread: thread.id,
      author: user.id,
      authorRole: role,
      body: masked.text || '(attachment)',
      originalBody: masked.masked ? text : null,
      masked: masked.masked,
      attachments,
    },
  })
  const now = new Date()
  const read = { ...(thread.read ?? {}) }
  if (role === 'buyer') read.buyerAt = now.toISOString()
  if (role === 'seller') read.sellerAt = now.toISOString()

  // Email the other side, at most once per 15 minutes per thread (a digest, not a flood)
  const recipients: { id: number; key: 'buyerNotifiedAt' | 'sellerNotifiedAt'; link: string }[] = []
  if (role !== 'buyer') recipients.push({ id: buyerId, key: 'buyerNotifiedAt', link: `/account/messages/${thread.id}` })
  if (role !== 'seller' && sellerUserId) recipients.push({ id: sellerUserId, key: 'sellerNotifiedAt', link: `/account/messages/${thread.id}` })
  for (const r of recipients) {
    const last = read[r.key] ? new Date(read[r.key]!).getTime() : 0
    if (now.getTime() - last < DIGEST_MS) continue
    read[r.key] = now.toISOString()
    await notifyUser(payload, r.id, {
      type: 'message.new',
      title: `New message: ${thread.subject}`,
      lines: [masked.text.slice(0, 200)],
      link: r.link,
      linkLabel: 'Reply',
    })
  }
  // BALTORO's own stones: the team answers (same 15-minute digest)
  if (role === 'buyer' && !sellerUserId) {
    const last = read.sellerNotifiedAt ? new Date(read.sellerNotifiedAt).getTime() : 0
    if (now.getTime() - last >= DIGEST_MS) {
      read.sellerNotifiedAt = now.toISOString()
      await notifyTeam(
        payload,
        { type: 'message.new', title: `New message: ${thread.subject}`, lines: [masked.text.slice(0, 200)], link: `/account/messages/${thread.id}`, linkLabel: 'Reply' },
        { includeStaff: true },
      )
    }
  }
  await payload.update({
    collection: 'threads',
    id: thread.id,
    overrideAccess: true,
    data: { lastMessageAt: now.toISOString(), lastPreview: masked.text.slice(0, 140), read },
  })
  // A reply updates the seller's typical reply time (E7); never blocks the message
  if (role !== 'buyer') await refreshReplyTime(payload, relId(thread.seller)!).catch((e) => payload.logger.error(e))
  return { message, masked: masked.masked }
}

/**
 * Typical reply time for storefronts and stone pages (E7): median over the last 90 days,
 * shown only after three answered conversations. Stored in whole hours, rounded up.
 */
export async function refreshReplyTime(payload: Payload, sellerId: number) {
  const since = new Date(Date.now() - 90 * 86_400_000).toISOString()
  const threads = await payload.find({
    collection: 'threads',
    overrideAccess: true,
    depth: 0,
    limit: 200,
    pagination: false,
    where: { and: [{ seller: { equals: sellerId } }, { createdAt: { greater_than: since } }] },
    select: { createdAt: true },
  })
  let hours: number | null = null
  if (threads.docs.length >= 3) {
    const messages = await payload.find({
      collection: 'messages',
      overrideAccess: true,
      depth: 0,
      limit: 5000,
      pagination: false,
      where: { thread: { in: threads.docs.map((t) => t.id) } },
      select: { thread: true, authorRole: true, createdAt: true },
    })
    const median = medianReplyHours(
      messages.docs.map((m) => ({ thread: relId(m.thread)!, role: m.authorRole, at: new Date(m.createdAt).getTime() })),
    )
    hours = median === null ? null : Math.max(1, Math.ceil(median))
  }
  const profile = await payload.findByID({ collection: 'seller-profiles', id: sellerId, depth: 0, overrideAccess: true })
  if ((profile.stats?.responseHours ?? null) === hours) return
  await payload.update({
    collection: 'seller-profiles',
    id: sellerId,
    overrideAccess: true,
    data: { stats: { ...profile.stats, responseHours: hours } },
    context: { disableRevalidate: true },
  })
}

export async function markThreadRead(payload: Payload, { user, threadId }: { user: User; threadId: number }) {
  const thread = await payload.findByID({ collection: 'threads', id: threadId, depth: 1, overrideAccess: true })
  const house = Boolean((thread.seller as SellerProfile | null)?.isHouse)
  const key = user.id === relId(thread.buyer) ? 'buyerAt' : user.id === relId(thread.sellerUser) || (house && isStaff(user)) ? 'sellerAt' : null
  if (!key) return
  await payload.update({ collection: 'threads', id: threadId, overrideAccess: true, data: { read: { ...thread.read, [key]: new Date().toISOString() } } })
}

// ── Offers ───────────────────────────────────────────────────────────

const pushHistory = (o: Offer, by: string, event: string, amount?: number | null) => [
  ...(o.history ?? []),
  { at: new Date().toISOString(), by, event, amount: amount ?? null },
]

export async function makeOffer(
  payload: Payload,
  { buyer, stoneSku, amount, days = 3, message }: { buyer: User; stoneSku: string; amount: string; days?: number; message?: string },
) {
  if (!buyer._verified) throw new MarketplaceError('Please confirm your email address before making offers.')
  const res = await payload.find({ collection: 'stones', where: { sku: { equals: stoneSku } }, depth: 1, limit: 1, overrideAccess: true })
  const stone = res.docs[0] as Stone | undefined
  if (!stone || stone.status !== 'live' || !stone.acceptOffers || typeof stone.price !== 'number')
    throw new MarketplaceError('This stone is not open to offers.')
  const seller = stone.seller as SellerProfile
  if (relId(seller.user) === buyer.id) throw new MarketplaceError('This is your own stone.')
  const minor = toMinor(Number(String(amount).replace(/[,\s]/g, '')))
  if (!Number.isFinite(minor) || minor <= 0) throw new MarketplaceError('Enter your offer.')
  if (minor >= stone.price) throw new MarketplaceError('Your offer is at or above the price. You can buy it directly.')
  const open = await payload.count({
    collection: 'offers',
    where: { and: [{ buyer: { equals: buyer.id } }, { stone: { equals: stone.id } }, { status: { in: ['pending', 'countered'] } }] },
    overrideAccess: true,
  })
  if (open.totalDocs) throw new MarketplaceError('You already have an open offer on this stone.')

  const expiresAt = new Date(Date.now() + Math.min(Math.max(days, 1), 7) * 24 * 3600_000).toISOString()
  // Below the seller's private minimum: declined automatically, without revealing the minimum
  const autoDecline = typeof stone.minimumOffer === 'number' && minor < stone.minimumOffer
  const offer = await payload.create({
    collection: 'offers',
    overrideAccess: true,
    data: {
      stone: stone.id,
      buyer: buyer.id,
      seller: seller.id,
      sellerUser: relId(seller.user),
      currency: stone.currency,
      amount: minor,
      status: autoDecline ? 'declined' : 'pending',
      message: message?.trim().slice(0, 1000),
      expiresAt,
      history: [{ at: new Date().toISOString(), by: 'buyer', event: autoDecline ? 'auto-declined' : 'offered', amount: minor }],
    },
  })
  const price = (n: number) => formatMoney(n, stone.currency)
  if (autoDecline) {
    await notifyUser(payload, buyer.id, {
      type: 'offer.declined',
      title: `Offer not accepted: ${stone.title}`,
      lines: [`Your offer of ${price(minor)} is below what the seller can accept. You are welcome to make a higher offer.`],
      link: `/account/offers`,
      linkLabel: 'Your offers',
    })
  } else {
    const to = relId(seller.user)
    const msg = {
      type: 'offer.new',
      title: `New offer on ${stone.title}: ${price(minor)}`,
      lines: [`Listed at ${price(stone.price)}. The offer expires in ${days} days.`, message ?? ''],
      link: seller.isHouse ? `/admin/collections/offers/${offer.id}` : '/account/selling/offers',
      linkLabel: 'Respond',
    }
    if (to) await notifyUser(payload, to, msg)
    else await notifyTeam(payload, msg, { includeStaff: true })
  }
  return offer
}

/** Seller (or BALTORO staff for house stones) accepts, declines or counters. */
export async function respondToOffer(
  payload: Payload,
  { user, offerId, action, counter }: { user: User; offerId: number; action: 'accept' | 'decline' | 'counter'; counter?: string },
) {
  const offer = (await payload.findByID({ collection: 'offers', id: offerId, depth: 1, overrideAccess: true })) as Offer
  const seller = offer.seller as SellerProfile
  const mine = relId(offer.sellerUser) === user.id || (seller.isHouse && isStaff(user))
  if (!mine) throw new MarketplaceError('Not your offer to answer.')
  if (offer.status !== 'pending') throw new MarketplaceError('This offer is no longer open.')
  if (offer.expiresAt && new Date(offer.expiresAt) < new Date()) throw new MarketplaceError('This offer has expired.')
  const stone = offer.stone as Stone
  const settings = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
  const price = (n: number) => formatMoney(n, offer.currency)
  const buyer = relId(offer.buyer)!

  if (action === 'accept') {
    const until = new Date(Date.now() + (settings.offerCheckoutHours ?? 48) * 3600_000).toISOString()
    await payload.update({
      collection: 'offers',
      id: offer.id,
      overrideAccess: true,
      data: { status: 'accepted', acceptedPrice: offer.amount, acceptedUntil: until, history: pushHistory(offer, 'seller', 'accepted', offer.amount) },
    })
    await notifyUser(payload, buyer, {
      type: 'offer.accepted',
      title: `Offer accepted: ${stone.title} at ${price(offer.amount)}`,
      lines: [`You can buy it at this price for the next ${settings.offerCheckoutHours ?? 48} hours.`],
      link: '/account/offers',
      linkLabel: 'Buy at this price',
    })
  } else if (action === 'decline') {
    await payload.update({ collection: 'offers', id: offer.id, overrideAccess: true, data: { status: 'declined', history: pushHistory(offer, 'seller', 'declined') } })
    await notifyUser(payload, buyer, { type: 'offer.declined', title: `Offer declined: ${stone.title}`, lines: ['The seller declined your offer.'], link: '/account/offers', linkLabel: 'Your offers' })
  } else {
    const c = toMinor(Number(String(counter ?? '').replace(/[,\s]/g, '')))
    if (!Number.isFinite(c) || c <= offer.amount || (typeof stone.price === 'number' && c >= stone.price))
      throw new MarketplaceError('A counter-offer must be between the offer and the listed price.')
    await payload.update({
      collection: 'offers',
      id: offer.id,
      overrideAccess: true,
      data: { status: 'countered', counterAmount: c, history: pushHistory(offer, 'seller', 'countered', c) },
    })
    await notifyUser(payload, buyer, {
      type: 'offer.countered',
      title: `Counter-offer on ${stone.title}: ${price(c)}`,
      lines: ['Accept it, decline, or let it expire.'],
      link: '/account/offers',
      linkLabel: 'Respond',
    })
  }
}

/** Buyer accepts a counter-offer, or withdraws. */
export async function buyerOfferAction(payload: Payload, { user, offerId, action }: { user: User; offerId: number; action: 'accept_counter' | 'withdraw' }) {
  const offer = (await payload.findByID({ collection: 'offers', id: offerId, depth: 1, overrideAccess: true })) as Offer
  if (relId(offer.buyer) !== user.id) throw new MarketplaceError('Not your offer.')
  const settings = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
  if (action === 'withdraw') {
    if (!['pending', 'countered'].includes(offer.status)) throw new MarketplaceError('This offer is no longer open.')
    await payload.update({ collection: 'offers', id: offer.id, overrideAccess: true, data: { status: 'withdrawn', history: pushHistory(offer, 'buyer', 'withdrawn') } })
    return
  }
  if (offer.status !== 'countered' || !offer.counterAmount) throw new MarketplaceError('There is no counter-offer to accept.')
  const until = new Date(Date.now() + (settings.offerCheckoutHours ?? 48) * 3600_000).toISOString()
  await payload.update({
    collection: 'offers',
    id: offer.id,
    overrideAccess: true,
    data: { status: 'accepted', acceptedPrice: offer.counterAmount, acceptedUntil: until, history: pushHistory(offer, 'buyer', 'accepted counter', offer.counterAmount) },
  })
}

/** The price this buyer may pay for this stone right now (an accepted, unexpired offer), or null. */
export async function acceptedOfferPrice(payload: Payload, buyerId: number, stoneId: number, now = new Date()) {
  const res = await payload.find({
    collection: 'offers',
    where: {
      and: [
        { buyer: { equals: buyerId } },
        { stone: { equals: stoneId } },
        { status: { equals: 'accepted' } },
        { acceptedUntil: { greater_than: now.toISOString() } },
      ],
    },
    sort: '-updatedAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const o = res.docs[0]
  return o && typeof o.acceptedPrice === 'number' ? { offerId: o.id, price: o.acceptedPrice } : null
}

/** Expired offers close themselves (scheduled). */
export async function expireOffers(payload: Payload, now = new Date()) {
  const res = await payload.update({
    collection: 'offers',
    where: { and: [{ status: { in: ['pending', 'countered'] } }, { expiresAt: { less_than: now.toISOString() } }] },
    data: { status: 'expired' },
    overrideAccess: true,
  })
  return res.docs.length
}

// ── Reviews & reports ────────────────────────────────────────────────

const REVIEWABLE = ['accepted', 'payout_due', 'completed']

export async function leaveReview(
  payload: Payload,
  {
    user,
    dealId,
    rating,
    accuracy,
    communication,
    shipping,
    comment,
  }: { user: User; dealId: number; rating: number; accuracy?: number; communication?: number; shipping?: number; comment?: string },
) {
  const deal = await payload.findByID({ collection: 'deals', id: dealId, depth: 0, overrideAccess: true })
  if (!REVIEWABLE.includes(deal.status)) throw new MarketplaceError('Reviews open once the deal is complete.')
  const direction = relId(deal.buyer) === user.id ? 'buyer_to_seller' : relId(deal.sellerUser) === user.id ? 'seller_to_buyer' : null
  if (!direction) throw new MarketplaceError('Only the buyer and seller of this deal can review it.')
  const already = await payload.count({ collection: 'reviews', where: { and: [{ deal: { equals: deal.id } }, { direction: { equals: direction } }] }, overrideAccess: true })
  if (already.totalDocs) throw new MarketplaceError('You have already reviewed this deal.')
  const stars = (n?: number) => (n === undefined ? undefined : Math.min(5, Math.max(1, Math.round(n))))
  const review = await payload.create({
    collection: 'reviews',
    overrideAccess: true,
    data: {
      deal: deal.id,
      direction,
      author: user.id,
      authorName: user.name.split(' ')[0],
      seller: relId(deal.seller)!,
      buyer: relId(deal.buyer)!,
      rating: stars(rating)!,
      accuracy: direction === 'buyer_to_seller' ? stars(accuracy) : undefined,
      communication: stars(communication),
      shipping: direction === 'buyer_to_seller' ? stars(shipping) : undefined,
      comment: comment?.trim().slice(0, 2000),
    },
  })
  if (direction === 'buyer_to_seller') await refreshSellerStats(payload, relId(deal.seller)!)
  return review
}

export async function replyToReview(payload: Payload, { user, reviewId, reply }: { user: User; reviewId: number; reply: string }) {
  const r = await payload.findByID({ collection: 'reviews', id: reviewId, depth: 1, overrideAccess: true })
  const seller = r.seller as SellerProfile
  if (r.direction !== 'buyer_to_seller' || relId(seller.user) !== user.id) throw new MarketplaceError('Only the reviewed seller can reply.')
  if (r.reply) throw new MarketplaceError('You have already replied.')
  await payload.update({ collection: 'reviews', id: r.id, overrideAccess: true, data: { reply: reply.trim().slice(0, 1000), repliedAt: new Date().toISOString() } })
}

/** Rating, review count and completed sales shown on storefronts (spec 9.7). */
export async function refreshSellerStats(payload: Payload, sellerId: number) {
  const [reviews, sales] = await Promise.all([
    payload.find({
      collection: 'reviews',
      where: { and: [{ seller: { equals: sellerId } }, { direction: { equals: 'buyer_to_seller' } }, { hidden: { not_equals: true } }] },
      limit: 5000,
      depth: 0,
      select: { rating: true },
      overrideAccess: true,
    }),
    payload.count({ collection: 'deals', where: { and: [{ seller: { equals: sellerId } }, { status: { in: REVIEWABLE } }] }, overrideAccess: true }),
  ])
  const n = reviews.docs.length
  const avg = n ? Math.round((reviews.docs.reduce((s, r) => s + r.rating, 0) / n) * 10) / 10 : null
  const profile = await payload.findByID({ collection: 'seller-profiles', id: sellerId, depth: 0, overrideAccess: true })
  await payload.update({
    collection: 'seller-profiles',
    id: sellerId,
    overrideAccess: true,
    data: { stats: { ...profile.stats, ratingAverage: avg, ratingCount: n, completedSales: sales.totalDocs } },
  })
}

export async function fileReport(
  payload: Payload,
  {
    user,
    targetType,
    targetId,
    reason,
    details,
  }: { user: User | null; targetType: 'stone' | 'message' | 'user' | 'seller'; targetId: number; reason: string; details?: string },
) {
  const report = await payload.create({
    collection: 'reports',
    overrideAccess: true,
    data: {
      reporter: user?.id,
      targetType,
      [targetType]: targetId,
      reason: reason as never,
      details: details?.trim().slice(0, 4000),
      status: 'open',
    },
  })
  await audit(payload, undefined, { summary: `Report on ${targetType} ${targetId}: ${reason}`, collectionSlug: 'reports', documentId: report.id, after: reason })
  await notifyTeam(payload, {
    type: 'team.report',
    title: `New report (${reason})`,
    lines: [details?.slice(0, 200) ?? ''],
    link: `/admin/collections/reports/${report.id}`,
    linkLabel: 'Open the report',
  }, { includeStaff: true })
  return report
}
