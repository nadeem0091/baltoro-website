import type { Payload, Where } from 'payload'

import { refreshRates } from '@/lib/currency'
import { parseFilters, toWhere } from '@/lib/catalog/filters'

import { expireOffers } from '@/lib/marketplace/conversations'
import { purgeIdDocuments } from '@/lib/marketplace/retention'

import { act, DealError } from './deal-service'
import { notifyUser } from './notify'

/**
 * Everything that happens because time passed (spec 5, 8). Runs every few
 * minutes from the job queue (or a platform cron). `now` is injectable so
 * tests can jump ahead in time.
 */
export async function runScheduledChecks(
  payload: Payload,
  now = new Date(),
  /** Tests pass their own order ids so a simulated clock never touches anyone else's orders. */
  opts: { orderIds?: number[] } = {},
) {
  const iso = now.toISOString()
  const onlyOrders: Where[] = opts.orderIds ? [{ id: { in: opts.orderIds } }] : []
  const onlyDeals: Where[] = opts.orderIds ? [{ order: { in: opts.orderIds } }] : []
  const settings = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
  const report = { expired: 0, reminders: 0, autoAccepted: 0, missedShipping: 0 }
  const safely = async (fn: () => Promise<unknown>) => {
    try {
      await fn()
      return true
    } catch (e) {
      if (!(e instanceof DealError)) payload.logger.error(e)
      return false
    }
  }

  // 1. Unpaid orders past their reservation: cancel, stones go live again
  const overdue = await payload.find({
    collection: 'orders',
    where: { and: [{ status: { in: ['awaiting_payment', 'awaiting_quote'] } }, { reservedUntil: { less_than: iso } }, ...onlyOrders] },
    depth: 0,
    limit: 100,
    overrideAccess: true,
  })
  for (const order of overdue.docs) {
    const deals = await payload.find({ collection: 'deals', where: { order: { equals: order.id } }, depth: 0, overrideAccess: true })
    for (const d of deals.docs)
      if (await safely(() => act(payload, { dealId: d.id, action: 'expire', who: 'system', now }))) report.expired++
  }

  // 2. Sellers who did not ship in time: deal cancelled, buyer refunded
  const late = await payload.find({
    collection: 'deals',
    where: { and: [{ status: { equals: 'awaiting_shipment' } }, { 'dates.shipBy': { less_than: iso } }, ...onlyDeals] },
    depth: 0,
    limit: 100,
    overrideAccess: true,
  })
  for (const d of late.docs)
    if (await safely(() => act(payload, { dealId: d.id, action: 'seller_missed_deadline', who: 'system', now }))) report.missedShipping++

  // 3. Reminder 24 h before the inspection period ends
  const remind = await payload.find({
    collection: 'deals',
    where: {
      and: [
        { status: { equals: 'delivered' } },
        { 'dates.reminderAt': { less_than: iso } },
        { 'dates.reminderSent': { not_equals: true } },
        ...onlyDeals,
      ],
    },
    depth: 1,
    limit: 100,
    overrideAccess: true,
  })
  for (const d of remind.docs) {
    const buyer = typeof d.buyer === 'object' ? d.buyer.id : d.buyer
    const orderNumber = typeof d.order === 'object' ? d.order.orderNumber : ''
    await notifyUser(payload, buyer, {
      type: 'deal.reminder',
      title: `One day left to inspect your stone (${orderNumber})`,
      lines: [
        settings.autoAccept
          ? 'If we do not hear from you, the stone is accepted automatically when the inspection period ends.'
          : 'Please accept the stone or report a problem.',
      ],
      link: `/account/orders/${orderNumber}`,
      linkLabel: 'Accept or report',
    })
    await payload.update({ collection: 'deals', id: d.id, data: { dates: { ...d.dates, reminderSent: true } }, overrideAccess: true })
    report.reminders++
  }

  // 4. Auto-accept when the inspection period ends without a report
  if (settings.autoAccept) {
    const due = await payload.find({
      collection: 'deals',
      where: { and: [{ status: { equals: 'delivered' } }, { 'dates.inspectionEndsAt': { less_than: iso } }, ...onlyDeals] },
      depth: 0,
      limit: 100,
      overrideAccess: true,
    })
    for (const d of due.docs)
      if (await safely(() => act(payload, { dealId: d.id, action: 'auto_accept', who: 'system', now }))) report.autoAccepted++
  }

  if (opts.orderIds) return report // tests: leave global chores alone

  // Offers past their expiry close themselves
  await expireOffers(payload, now)

  // 5. Daily currency rates (refreshRates is a no-op if the service is down)
  const rates = await payload.findGlobal({ slug: 'currency-rates', overrideAccess: true, depth: 0 })
  if (!rates.fetchedAt || now.getTime() - new Date(rates.fetchedAt).getTime() > 24 * 3600_000) {
    await refreshRates(payload)
    // 6. Once a day, alongside the rates: delete ID documents past their retention period
    await purgeIdDocuments(payload, now).catch((e) => payload.logger.error({ err: e }, 'ID document retention failed'))
  }

  return report
}

/** A stone just went live: tell everyone whose saved search it matches (at most once an hour per search). */
export async function savedSearchAlerts(payload: Payload, stoneId: number, now = new Date()) {
  const stone = await payload.findByID({ collection: 'stones', id: stoneId, depth: 1, overrideAccess: true })
  if (!stone || stone.status !== 'live') return 0
  const searches = await payload.find({ collection: 'saved-searches', where: { active: { equals: true } }, depth: 0, limit: 1000, overrideAccess: true })
  let sent = 0
  for (const s of searches.docs) {
    if (s.lastNotifiedAt && now.getTime() - new Date(s.lastNotifiedAt).getTime() < 3600_000) continue
    const filters = parseFilters(new URLSearchParams(s.query))
    // Same public rules as the collection page: run as an anonymous visitor
    const match = await payload.count({
      collection: 'stones',
      overrideAccess: false,
      where: { and: [toWhere(filters), { id: { equals: stone.id } }] },
    })
    if (!match.totalDocs) continue
    const userId = typeof s.user === 'object' ? s.user.id : s.user
    const gem = typeof stone.gemType === 'object' ? stone.gemType.slug : ''
    await notifyUser(payload, userId, {
      type: 'saved-search.match',
      title: `New on BALTORO: ${stone.title}`,
      lines: [`It matches your saved search "${s.name}".`],
      link: `/gems/${gem}/${stone.slug}`,
      linkLabel: 'See the stone',
    })
    await payload.update({ collection: 'saved-searches', id: s.id, data: { lastNotifiedAt: now.toISOString() }, overrideAccess: true })
    sent++
  }
  return sent
}
