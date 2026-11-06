import type { Endpoint, PayloadRequest, Where } from 'payload'

import { formatMoney } from '@/domain/money'
import { mergeGemType } from '@/lib/marketplace/gem-merge'
import { mergeOrigin } from '@/lib/marketplace/origin-merge'
import { moderateListing } from '@/lib/marketplace/listings'
import { decideApplication, MarketplaceError } from '@/lib/marketplace/sellers'
import type { User } from '@/payload-types'

const json = (data: unknown, status = 200) => Response.json(data, { status })

function staffUser(req: PayloadRequest): User | null {
  const u = req.user
  if (!u || u.collection !== 'users') return null
  const roles = (u as User).roles ?? []
  return roles.includes('owner') || roles.includes('staff') ? (u as User) : null
}
const isOwner = (u: User | null) => Boolean(u?.roles?.includes('owner'))

/** Listing review panel on each stone (spec 9.4): status, automatic checks, decision buttons. */
export const stoneReviewEndpoints: Endpoint[] = [
  {
    path: '/:id/review',
    method: 'get',
    handler: async (req) => {
      const user = staffUser(req)
      if (!user) return json({ error: 'Forbidden' }, 403)
      const s = await req.payload.findByID({ collection: 'stones', id: Number(req.routeParams?.id), depth: 1, overrideAccess: true })
      const seller = typeof s.seller === 'object' ? s.seller : null
      return json({
        status: s.status,
        house: Boolean(seller?.isHouse),
        seller: seller ? { shopName: seller.shopName, level: seller.level, id: seller.id } : null,
        canDecide: ['pending', 'changes', 'draft'].includes(s.status) && !seller?.isHouse,
        note: s.moderation?.note ?? null,
        reviewedAt: s.moderation?.reviewedAt ?? null,
        flags: (s.fraudFlags ?? []).map((f) => ({ code: f.code, detail: f.detail })),
      })
    },
  },
  {
    path: '/:id/review',
    method: 'post',
    handler: async (req) => {
      const user = staffUser(req)
      if (!user) return json({ error: 'Forbidden' }, 403)
      const body = (await req.json?.()) ?? {}
      const decision = String(body.decision)
      if (!['approve', 'changes', 'reject'].includes(decision)) return json({ error: 'Unknown decision' }, 400)
      try {
        await moderateListing(req.payload, {
          stoneId: Number(req.routeParams?.id),
          decision: decision as 'approve' | 'changes' | 'reject',
          staff: user,
          note: typeof body.note === 'string' ? body.note.slice(0, 2000) : undefined,
        })
        return json({ ok: true })
      } catch (e) {
        if (e instanceof MarketplaceError) return json({ error: e.message }, 409)
        throw e
      }
    },
  },
]

/** Owner's decision on a seller application (spec 9.3). Staff can read but not decide. */
export const applicationEndpoints: Endpoint[] = [
  {
    path: '/:id/decide',
    method: 'post',
    handler: async (req) => {
      const user = staffUser(req)
      if (!isOwner(user)) return json({ error: 'Only the Owner can decide applications.' }, 403)
      const body = (await req.json?.()) ?? {}
      const decision = String(body.decision)
      if (!['approve', 'reject', 'more_info'].includes(decision)) return json({ error: 'Unknown decision' }, 400)
      try {
        await decideApplication(req.payload, {
          applicationId: Number(req.routeParams?.id),
          decision: decision as 'approve' | 'reject' | 'more_info',
          owner: user!,
          note: typeof body.note === 'string' ? body.note.slice(0, 2000) : undefined,
        })
        return json({ ok: true })
      } catch (e) {
        if (e instanceof MarketplaceError) return json({ error: e.message }, 409)
        throw e
      }
    },
  },
]

type Queue = { key: string; label: string; count: number; href: string; ownerOnly?: boolean }

const listHref = (slug: string, where: Where) => {
  const params = new URLSearchParams()
  const walk = (w: unknown, prefix: string) => {
    if (w && typeof w === 'object' && !Array.isArray(w)) for (const [k, v] of Object.entries(w)) walk(v, `${prefix}[${k}]`)
    else if (Array.isArray(w)) w.forEach((v, i) => walk(v, `${prefix}[${i}]`))
    else params.append(prefix, String(w))
  }
  walk(where, 'where')
  return `/admin/collections/${slug}?${params.toString()}`
}

/** Dashboard "what needs me today" queues (spec 12) and the sales/commission CSV (Owner). */
export const marketplaceAdminEndpoints: Endpoint[] = [
  // Stones on sale per gem node, for the admin list (Update 02+03 B4)
  {
    path: '/gem-counts',
    method: 'get',
    handler: async (req) => {
      if (!staffUser(req)) return json({ error: 'Forbidden' }, 403)
      const [gems, stones] = await Promise.all([
        req.payload.find({ collection: 'gem-types', limit: 5000, pagination: false, depth: 0, overrideAccess: true, select: { parent: true } }),
        req.payload.find({ collection: 'stones', limit: 20000, pagination: false, depth: 0, overrideAccess: true, where: { status: { in: ['live', 'reserved'] } }, select: { gemType: true } }),
      ])
      const parentOf = new Map(gems.docs.map((g) => [g.id, typeof g.parent === 'object' ? (g.parent?.id ?? null) : (g.parent ?? null)]))
      const counts: Record<string, { own: number; total: number }> = {}
      for (const g of gems.docs) counts[g.id] = { own: 0, total: 0 }
      for (const s of stones.docs) {
        let at: number | null = (typeof s.gemType === 'object' ? s.gemType?.id : s.gemType) ?? null
        if (at !== null && counts[at]) counts[at].own++
        for (let i = 0; at !== null && i < 8; i++) {
          if (counts[at]) counts[at].total++
          at = parentOf.get(at) ?? null
        }
      }
      return json(counts)
    },
  },
  // Merge a duplicate or misspelled gem node into another (B4)
  {
    path: '/gem-merge',
    method: 'post',
    handler: async (req) => {
      if (!staffUser(req)) return json({ error: 'Forbidden' }, 403)
      const body = (await req.json?.().catch(() => null)) as { from?: unknown; into?: unknown } | null
      const from = Number(body?.from)
      const into = Number(body?.into)
      if (!Number.isInteger(from) || !Number.isInteger(into)) return json({ error: 'Choose a gem to merge into.' }, 400)
      try {
        return json(await mergeGemType(req.payload, req, from, into))
      } catch (e) {
        if (e instanceof MarketplaceError) return json({ error: e.message }, 400)
        throw e
      }
    },
  },
  // Merge a duplicate or misspelled origin into another (D)
  {
    path: '/origin-merge',
    method: 'post',
    handler: async (req) => {
      if (!staffUser(req)) return json({ error: 'Forbidden' }, 403)
      const body = (await req.json?.().catch(() => null)) as { from?: unknown; into?: unknown } | null
      const from = Number(body?.from)
      const into = Number(body?.into)
      if (!Number.isInteger(from) || !Number.isInteger(into)) return json({ error: 'Choose a place to merge into.' }, 400)
      try {
        return json(await mergeOrigin(req.payload, req, from, into))
      } catch (e) {
        if (e instanceof MarketplaceError) return json({ error: e.message }, 400)
        throw e
      }
    },
  },
  {
    path: '/admin-queues',
    method: 'get',
    handler: async (req) => {
      const user = staffUser(req)
      if (!user) return json({ error: 'Forbidden' }, 403)
      const p = req.payload
      const defs: { key: string; label: string; slug: 'deals' | 'stones' | 'seller-applications' | 'reports' | 'orders' | 'trade-applications' | 'quote-requests' | 'sell-offers' | 'inquiries' | 'gem-types' | 'origins'; where: Where; ownerOnly?: boolean }[] = [
        { key: 'payments', label: 'Payments to confirm', slug: 'orders', where: { status: { equals: 'payment_review' } }, ownerOnly: true },
        { key: 'quotes', label: 'Shipping quotes to set', slug: 'orders', where: { status: { equals: 'awaiting_quote' } } },
        { key: 'applications', label: 'Seller applications', slug: 'seller-applications', where: { status: { equals: 'submitted' } } },
        { key: 'listings', label: 'Listings to review', slug: 'stones', where: { status: { equals: 'pending' } } },
        { key: 'gemSuggestions', label: 'Gem types suggested by sellers', slug: 'gem-types', where: { status: { equals: 'pending' } } },
        { key: 'originSuggestions', label: 'Places added by sellers', slug: 'origins', where: { status: { equals: 'pending' } } },
        { key: 'trade', label: 'Trade applications', slug: 'trade-applications', where: { status: { equals: 'submitted' } } },
        { key: 'quotes', label: 'Quote requests for BALTORO', slug: 'quote-requests', where: { and: [{ isHouse: { equals: true } }, { status: { equals: 'open' } }] } },
        { key: 'arriving', label: 'Stones arriving (Route A)', slug: 'deals', where: { status: { equals: 'shipped_to_baltoro' } } },
        { key: 'inspect', label: 'Stones to inspect', slug: 'deals', where: { status: { equals: 'received_at_baltoro' } } },
        { key: 'ship', label: 'Ready to ship to buyer', slug: 'deals', where: { status: { in: ['preparing', 'inspected'] } } },
        { key: 'disputes', label: 'Open disputes', slug: 'deals', where: { status: { equals: 'disputed' } } },
        { key: 'sellOffers', label: 'Stones offered to BALTORO', slug: 'sell-offers', where: { status: { equals: 'new' } } },
        { key: 'viewings', label: 'Private viewing requests', slug: 'inquiries', where: { and: [{ type: { equals: 'viewing' } }, { status: { equals: 'new' } }] } },
        { key: 'messages', label: 'Contact messages', slug: 'inquiries', where: { and: [{ type: { equals: 'contact' } }, { status: { equals: 'new' } }] } },
        { key: 'reports', label: 'Reports to review', slug: 'reports', where: { status: { in: ['open', 'reviewing'] } } },
        { key: 'payouts', label: 'Seller payouts due', slug: 'deals', where: { status: { equals: 'payout_due' } }, ownerOnly: true },
        { key: 'refunds', label: 'Refunds due', slug: 'deals', where: { status: { equals: 'refund_due' } }, ownerOnly: true },
      ]
      const queues: Queue[] = []
      for (const d of defs) {
        if (d.ownerOnly && !isOwner(user)) continue
        const { totalDocs } = await p.count({ collection: d.slug, where: d.where, overrideAccess: true })
        queues.push({ key: d.key, label: d.label, count: totalDocs, href: listHref(d.slug, d.where), ownerOnly: d.ownerOnly })
      }
      return json({ queues, owner: isOwner(user) })
    },
  },
  {
    path: '/admin-reports/sales.csv',
    method: 'get',
    handler: async (req) => {
      const user = staffUser(req)
      if (!isOwner(user)) return json({ error: 'Owner only' }, 403)
      const from = req.searchParams.get('from')
      const to = req.searchParams.get('to')
      const and: Where[] = [{ status: { in: ['accepted', 'payout_due', 'completed'] } }]
      if (from) and.push({ createdAt: { greater_than_equal: new Date(from).toISOString() } })
      if (to) and.push({ createdAt: { less_than: new Date(to).toISOString() } })
      const deals = await req.payload.find({ collection: 'deals', where: { and }, depth: 1, limit: 5000, sort: 'createdAt', overrideAccess: true })
      const cell = (v: unknown) => {
        const s = String(v ?? '')
        // Quote everything; neutralise spreadsheet formulas
        return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`
      }
      const rows = [['Deal', 'Date', 'Status', 'Seller', 'House', 'Currency', 'Subtotal', 'Shipping', 'Commission', 'Payout to seller', 'Total']]
      for (const d of deals.docs) {
        const seller = typeof d.seller === 'object' ? d.seller : null
        const m = (n?: number | null) => formatMoney(n ?? 0, d.currency).replace(/[^\d.,-]/g, '')
        rows.push([
          d.dealNumber ?? '',
          (d.createdAt ?? '').slice(0, 10),
          d.status,
          seller?.shopName ?? '',
          d.isHouse ? 'yes' : 'no',
          d.currency,
          m(d.subtotal),
          m(d.shippingFee),
          m(d.commission),
          m(d.payoutDue),
          m(d.total),
        ])
      }
      const body = '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n')
      return new Response(body, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="baltoro-sales-${new Date().toISOString().slice(0, 10)}.csv"`,
          'Cache-Control': 'no-store',
        },
      })
    },
  },
]
