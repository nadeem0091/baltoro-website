import type { Payload } from 'payload'

import { check, deadlines, label, RULES, TERMINAL, type Actor, type DealAction, type DealState } from '@/domain/deal'
import { formatMoney } from '@/domain/money'
import { audit } from '@/lib/audit'
import type { Deal, Order, User } from '@/payload-types'

import { refreshSellerStats } from '@/lib/marketplace/conversations'

import { notifyTeam, notifyUser } from './notify'

/**
 * The only code allowed to move a deal (CLAUDE.md → Deals). Every step is
 * checked against src/domain/deal.ts, applied with compare-and-set so two
 * clicks can never both win, audited, and announced to the people involved.
 */

export class DealError extends Error {}

export type ActInput = {
  tracking?: { carrier?: string; number?: string; url?: string }
  shippingFee?: number // minor units, for set_shipping_quote
  note?: string
  reference?: string
}

type Who = User | 'system'

const relId = (v: unknown): number | null =>
  v && typeof v === 'object' ? ((v as { id: number }).id ?? null) : typeof v === 'number' ? v : null

/** Which hat is this user wearing for this action on this deal? */
export function actorFor(user: Who, deal: Pick<Deal, 'buyer' | 'sellerUser'>, action: DealAction): Actor | null {
  if (user === 'system') return 'system'
  if (user.accountStatus && user.accountStatus !== 'active') return null
  const roles = user.roles ?? []
  const hats: Actor[] = []
  if (roles.includes('owner')) hats.push('owner', 'staff')
  else if (roles.includes('staff')) hats.push('staff')
  if (relId(deal.buyer) === user.id) hats.push('buyer')
  if (relId(deal.sellerUser) === user.id) hats.push('seller')
  return RULES[action].by.find((a) => hats.includes(a)) ?? null
}

const orderLink = (order: Pick<Order, 'orderNumber'>) => `/account/orders/${order.orderNumber}`
const adminLink = (collection: string, id: number) => `/admin/collections/${collection}/${id}`

export async function act(
  payload: Payload,
  opts: { dealId: number; action: DealAction; who: Who; input?: ActInput; now?: Date },
): Promise<Deal> {
  const { dealId, action, who, input = {}, now = new Date() } = opts
  const deal = await payload.findByID({ collection: 'deals', id: dealId, depth: 0, overrideAccess: true })
  if (!deal) throw new DealError('Deal not found.')
  const actor = actorFor(who, deal, action)
  if (!actor) throw new DealError('You are not allowed to take this step.')
  const result = check({ state: deal.status as DealState, isHouse: Boolean(deal.isHouse), route: (deal.route as 'A' | 'B' | null) ?? null }, action, actor)
  if (!result.ok) throw new DealError(result.reason)

  const settings = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
  const data: Partial<Deal> = { status: result.to }
  const dates = { ...(deal.dates ?? {}) }

  switch (action) {
    case 'set_shipping_quote': {
      const fee = input.shippingFee
      if (typeof fee !== 'number' || !Number.isInteger(fee) || fee < 0) throw new DealError('Enter the shipping cost.')
      data.shippingFee = fee
      data.total = (deal.subtotal ?? 0) + fee
      break
    }
    case 'confirm_payment':
      dates.paidAt = now.toISOString()
      break
    case 'request_seller_shipment': {
      const d = deadlines({ reservationHours: settings.reservationHours, shipDeadlineDays: settings.shipDeadlineDays, inspectionDays: settings.inspectionDays }, { paidAt: now.getTime() })
      dates.shipBy = new Date(d.shipBy!).toISOString()
      break
    }
    case 'ship_to_baltoro':
    case 'ship_to_buyer':
      if (!input.tracking?.number?.trim()) throw new DealError('Add the tracking number.')
      data.tracking = {
        carrier: input.tracking.carrier?.trim().slice(0, 80) ?? null,
        number: input.tracking.number.trim().slice(0, 80),
        url: /^https:\/\//.test(input.tracking.url ?? '') ? input.tracking.url!.slice(0, 300) : null,
      }
      dates.shippedAt = now.toISOString()
      break
    case 'mark_delivered': {
      const d = deadlines({ reservationHours: settings.reservationHours, shipDeadlineDays: settings.shipDeadlineDays, inspectionDays: settings.inspectionDays }, { deliveredAt: now.getTime() })
      dates.deliveredAt = now.toISOString()
      dates.inspectionEndsAt = new Date(d.inspectionEndsAt!).toISOString()
      dates.reminderAt = new Date(d.reminderAt!).toISOString()
      dates.reminderSent = false
      break
    }
    case 'accept':
    case 'auto_accept':
    case 'resolve_release':
      dates.acceptedAt = now.toISOString()
      if (input.note) data.problem = { ...(deal.problem ?? {}), resolution: input.note.slice(0, 2000) }
      break
    case 'report_problem':
      if (!input.note?.trim()) throw new DealError('Please describe the problem.')
      data.problem = { description: input.note.trim().slice(0, 4000), reportedAt: now.toISOString() }
      break
    case 'resolve_refund':
      if (!input.note?.trim()) throw new DealError('Add a short note on the outcome.')
      data.problem = { ...(deal.problem ?? {}), resolution: input.note.trim().slice(0, 2000) }
      break
    case 'release_payout':
      if (!input.reference?.trim()) throw new DealError('Add the payout reference (bank or wallet transaction ID).')
      dates.completedAt = now.toISOString()
      break
    case 'record_refund':
      if (!input.reference?.trim()) throw new DealError('Add the refund reference.')
      break
    case 'complete':
      dates.completedAt = now.toISOString()
      break
  }
  data.dates = dates

  const entry = {
    at: now.toISOString(),
    action,
    from: deal.status,
    to: result.to,
    by: who === 'system' ? 'system' : `${actor}:${who.id}`,
    note: [input.note, input.reference ? `Reference: ${input.reference}` : null].filter(Boolean).join(' · ').slice(0, 2000) || null,
  }

  // Compare-and-set: only succeeds if nobody moved the deal since we read it
  const updated = await payload.update({
    collection: 'deals',
    where: { and: [{ id: { equals: deal.id } }, { status: { equals: deal.status } }] },
    data: { ...data, timeline: [...(deal.timeline ?? []), entry] },
    overrideAccess: true,
    context: { disableRevalidate: true },
  })
  if (updated.docs.length !== 1) throw new DealError('This deal changed a moment ago. Please refresh and try again.')
  const next = updated.docs[0] as Deal

  await audit(payload, undefined, {
    summary: `Deal ${deal.dealNumber}: ${action} (${deal.status} → ${result.to})`,
    collectionSlug: 'deals',
    documentId: deal.id,
    field: 'status',
    before: deal.status,
    after: result.to,
    actorLabel: who === 'system' ? 'system' : `${actor} (user ${who.id})`,
  })

  const stoneIds = (deal.items ?? []).map((i) => relId(i.stone)).filter((id): id is number => id !== null)
  if (result.to === 'paid') await setStoneStatus(payload, stoneIds, ['reserved'], 'sold')
  if (result.to === 'cancelled') await setStoneStatus(payload, stoneIds, ['reserved'], 'live')

  // The payouts ledger (spec 9.9): what was sent, when, and the reference
  if (action === 'release_payout' && who !== 'system') {
    const sellerId = relId(deal.seller)!
    const profile = await payload.findByID({ collection: 'seller-profiles', id: sellerId, depth: 1, overrideAccess: true })
    const method = typeof profile.payoutMethod === 'object' && profile.payoutMethod ? profile.payoutMethod.type : null
    await payload.create({
      collection: 'payouts',
      overrideAccess: true,
      data: {
        deal: deal.id,
        seller: sellerId,
        sellerUser: relId(deal.sellerUser),
        currency: deal.currency,
        gross: deal.subtotal ?? 0,
        commission: deal.commission ?? 0,
        amount: deal.payoutDue ?? 0,
        method,
        reference: input.reference!.trim().slice(0, 200),
        paidAt: now.toISOString(),
        recordedBy: who.id,
      },
    })
  }
  if (result.to === 'accepted' && !deal.isHouse) await refreshSellerStats(payload, relId(deal.seller)!)

  const order = await syncOrder(payload, relId(deal.order)!)
  await announce(payload, { deal: next, order, action, to: result.to, input })

  // Automatic follow-ups
  if (result.to === 'paid') {
    await act(payload, { dealId: deal.id, action: deal.isHouse ? 'start_preparing' : 'request_seller_shipment', who: 'system', now })
  }
  if (result.to === 'accepted') {
    await act(payload, { dealId: deal.id, action: deal.isHouse ? 'complete' : 'mark_payout_due', who: 'system', now })
  }
  return next
}

/** Moves stones between statuses, only from the expected ones (never touches a stone sold elsewhere). */
async function setStoneStatus(payload: Payload, ids: number[], from: string[], to: 'live' | 'reserved' | 'sold') {
  if (!ids.length) return
  await payload.update({
    collection: 'stones',
    where: { and: [{ id: { in: ids } }, { status: { in: from } }] },
    data: { status: to },
    overrideAccess: true,
  })
}

/** An order mirrors its deals: payment states move together; it closes when every deal is finished. */
export async function syncOrder(payload: Payload, orderId: number): Promise<Order> {
  const order = await payload.findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
  const deals = await payload.find({ collection: 'deals', where: { order: { equals: orderId } }, depth: 0, limit: 50, overrideAccess: true })
  const states = deals.docs.map((d) => d.status as DealState)
  let status: DealState
  const early = (['awaiting_quote', 'awaiting_payment', 'payment_review'] as DealState[]).find((s) => states.includes(s))
  if (early) status = early
  else if (states.every((s) => s === 'cancelled')) status = 'cancelled'
  else if (states.every((s) => TERMINAL.includes(s))) status = states.every((s) => s === 'refunded') ? 'refunded' : 'completed'
  else status = 'paid'
  const shippingFee = deals.docs.reduce((n, d) => n + (d.shippingFee ?? 0), 0)
  const subtotal = deals.docs.reduce((n, d) => n + (d.subtotal ?? 0), 0)
  const shippingQuoted = !states.includes('awaiting_quote')
  if (status !== order.status || shippingFee !== order.shippingFee || shippingQuoted !== order.shippingQuoted) {
    return (await payload.update({
      collection: 'orders',
      id: orderId,
      data: { status, shippingFee, subtotal, total: subtotal + shippingFee, shippingQuoted },
      overrideAccess: true,
    })) as Order
  }
  return order as Order
}

async function announce(
  payload: Payload,
  { deal, order, action, to, input }: { deal: Deal; order: Order; action: DealAction; to: DealState; input: ActInput },
) {
  const buyer = relId(deal.buyer)!
  const seller = relId(deal.sellerUser)
  const link = orderLink(order)
  const money = (n: number | null | undefined) => formatMoney(n ?? 0, deal.currency)
  const send = (userId: number | null, title: string, lines: string[], l = link, linkLabel = 'View your order') =>
    userId ? notifyUser(payload, userId, { type: `deal.${to}`, title, lines, link: l, linkLabel }) : Promise.resolve()

  switch (to) {
    case 'awaiting_payment':
      if (action === 'set_shipping_quote')
        return send(buyer, `Order ${order.orderNumber}: ready for payment`, [
          `Insured shipping is ${money(deal.shippingFee)}. Your total is ${money(order.total)}.`,
          'Payment details are on your order page. Please upload your payment proof once you have paid.',
        ])
      if (action === 'reject_payment_proof')
        return send(buyer, `Order ${order.orderNumber}: we could not match your payment`, [
          input.note ?? 'We could not find a payment matching your proof.',
          'Please check the details on your order page and upload the proof again.',
        ])
      return
    case 'payment_review':
      return notifyTeam(payload, {
        type: 'team.payment_proof',
        title: `Payment proof for ${order.orderNumber}`,
        lines: [`The buyer says they have paid ${money(order.total)}. Please check your account and confirm.`],
        link: adminLink('orders', order.id),
        linkLabel: 'Open the order',
      })
    case 'paid':
      return send(buyer, `Payment received for ${order.orderNumber}`, [
        `Thank you. We have received ${money(order.total)}.`,
        deal.isHouse ? 'We are preparing your stone for insured shipping.' : 'The seller has been asked to ship.',
      ])
    case 'awaiting_shipment':
      return send(seller, `Please ship ${deal.dealNumber}`, ['The buyer has paid BALTORO. Please ship within the deadline shown on the deal.'], '/account/selling/deals', 'Open the deal')
    case 'shipped_to_buyer':
      return send(buyer, `Your stone is on its way (${order.orderNumber})`, [
        `Tracking: ${[deal.tracking?.carrier, deal.tracking?.number].filter(Boolean).join(' ')}.`,
        'Your inspection period starts when it is delivered.',
      ])
    case 'delivered': {
      const ends = deal.dates?.inspectionEndsAt ? new Date(deal.dates.inspectionEndsAt).toUTCString().slice(0, 16) : ''
      return send(buyer, `Delivered: please inspect your stone (${order.orderNumber})`, [
        `Your inspection period ends on ${ends}.`,
        'If all is well, click Accept. If not, report a problem before then and we will step in.',
      ])
    }
    case 'disputed':
      return notifyTeam(payload, {
        type: 'team.dispute',
        title: `Problem reported on ${deal.dealNumber}`,
        lines: [deal.problem?.description ?? ''],
        link: adminLink('deals', deal.id),
        linkLabel: 'Open the deal',
      })
    case 'accepted':
      await send(buyer, `Thank you: ${order.orderNumber} is complete`, ['We hope you enjoy your stone.'])
      return send(seller, `Accepted by the buyer: ${deal.dealNumber}`, ['Your payout is now due. You will see it in Earnings once sent.'], '/account/selling/earnings', 'View earnings')
    case 'cancelled':
      return send(buyer, `Order ${order.orderNumber} cancelled`, [
        action === 'expire' ? 'The reservation ended before payment arrived, so the stones are back in the collection.' : 'Your order has been cancelled.',
      ])
    case 'refund_due':
      return send(buyer, `Refund on its way (${order.orderNumber})`, [input.note ?? 'We are arranging your refund.'])
    case 'refunded':
      return send(buyer, `Refund sent (${order.orderNumber})`, [input.reference ? `Reference: ${input.reference}.` : 'Your refund has been sent.'])
  }
  void label
}

/** Applies one action to every deal of an order (payment steps move together). */
export async function actOnOrder(
  payload: Payload,
  opts: { orderId: number; action: DealAction; who: Who; input?: ActInput; now?: Date },
) {
  const deals = await payload.find({ collection: 'deals', where: { order: { equals: opts.orderId } }, depth: 0, limit: 50, overrideAccess: true })
  if (!deals.docs.length) throw new DealError('Order not found.')
  for (const d of deals.docs) {
    if (d.status === 'cancelled') continue
    await act(payload, { ...opts, dealId: d.id })
  }
  return syncOrder(payload, opts.orderId)
}
