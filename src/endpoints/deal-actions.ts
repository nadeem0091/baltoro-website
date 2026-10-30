import type { Endpoint, PayloadRequest } from 'payload'

import { available, check, label, type DealAction, type DealState } from '@/domain/deal'
import { act, actOnOrder, actorFor, DealError, type ActInput } from '@/lib/commerce/deal-service'
import type { Deal, User } from '@/payload-types'

/** Plain-English button labels and what each one needs typed in. */
export const ACTION_UI: Partial<Record<DealAction, { label: string; needs?: 'fee' | 'tracking' | 'note' | 'reference'; danger?: boolean }>> = {
  set_shipping_quote: { label: 'Set shipping cost', needs: 'fee' },
  confirm_payment: { label: 'Confirm payment received' },
  reject_payment_proof: { label: 'Payment not found', needs: 'note', danger: true },
  start_preparing: { label: 'Start preparing' },
  receive_at_baltoro: { label: 'Received at BALTORO' },
  pass_inspection: { label: 'Inspection passed' },
  fail_inspection: { label: 'Inspection failed', needs: 'note', danger: true },
  ship_to_buyer: { label: 'Mark shipped to buyer', needs: 'tracking' },
  mark_delivered: { label: 'Mark delivered' },
  resolve_release: { label: 'Resolve: release to seller', needs: 'note' },
  resolve_refund: { label: 'Resolve: refund buyer', needs: 'note', danger: true },
  release_payout: { label: 'Record payout sent', needs: 'reference' },
  record_refund: { label: 'Record refund sent', needs: 'reference' },
  cancel: { label: 'Cancel order', danger: true },
}

const ORDER_LEVEL: DealAction[] = ['confirm_payment', 'reject_payment_proof', 'cancel']

function staffUser(req: PayloadRequest): User | null {
  const u = req.user
  if (!u || u.collection !== 'users') return null
  const roles = (u as User).roles ?? []
  return roles.includes('owner') || roles.includes('staff') ? (u as User) : null
}

function actionsFor(user: User, deals: Deal[], level: 'deal' | 'order') {
  const set = new Set<DealAction>()
  for (const d of deals) {
    for (const a of available({ state: d.status as DealState, isHouse: Boolean(d.isHouse), route: (d.route as 'A' | 'B' | null) ?? null }, 'owner')) {
      const actor = actorFor(user, d, a)
      if (!actor || !check({ state: d.status as DealState, isHouse: Boolean(d.isHouse), route: (d.route as 'A' | 'B' | null) ?? null }, a, actor).ok) continue
      if (!ACTION_UI[a]) continue
      if (level === 'order' ? ORDER_LEVEL.includes(a) : !ORDER_LEVEL.includes(a) || a === 'cancel') set.add(a)
    }
  }
  return [...set].map((a) => ({ action: a, ...ACTION_UI[a]! }))
}

function parseInput(body: Record<string, unknown>): ActInput {
  const s = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : undefined)
  const fee = typeof body.fee === 'string' ? Math.round(Number(body.fee) * 100) : undefined
  return {
    note: s(body.note, 2000),
    reference: s(body.reference, 200),
    shippingFee: Number.isFinite(fee) ? fee : undefined,
    tracking: { carrier: s(body.carrier, 80), number: s(body.trackingNumber, 80), url: s(body.trackingUrl, 300) },
  }
}

const json = (data: unknown, status = 200) => Response.json(data, { status })

export const dealEndpoints: Endpoint[] = [
  {
    path: '/:id/actions',
    method: 'get',
    handler: async (req) => {
      const user = staffUser(req)
      if (!user) return json({ error: 'Forbidden' }, 403)
      const deal = await req.payload.findByID({ collection: 'deals', id: Number(req.routeParams?.id), depth: 0, overrideAccess: true })
      return json({ status: deal.status, statusLabel: label(deal.status as DealState), actions: actionsFor(user, [deal as Deal], 'deal') })
    },
  },
  {
    path: '/:id/act',
    method: 'post',
    handler: async (req) => {
      const user = staffUser(req)
      if (!user) return json({ error: 'Forbidden' }, 403)
      const body = (await req.json?.()) ?? {}
      const action = String(body.action) as DealAction
      if (!ACTION_UI[action]) return json({ error: 'Unknown action' }, 400)
      try {
        const deal = await act(req.payload, { dealId: Number(req.routeParams?.id), action, who: user, input: parseInput(body) })
        return json({ ok: true, status: deal.status })
      } catch (e) {
        if (e instanceof DealError) return json({ error: e.message }, 409)
        throw e
      }
    },
  },
]

export const orderEndpoints: Endpoint[] = [
  {
    path: '/:id/actions',
    method: 'get',
    handler: async (req) => {
      const user = staffUser(req)
      if (!user) return json({ error: 'Forbidden' }, 403)
      const id = Number(req.routeParams?.id)
      const order = await req.payload.findByID({ collection: 'orders', id, depth: 0, overrideAccess: true })
      const deals = await req.payload.find({ collection: 'deals', where: { order: { equals: id } }, depth: 0, overrideAccess: true })
      return json({
        status: order.status,
        statusLabel: label(order.status as DealState),
        actions: actionsFor(user, deals.docs as Deal[], 'order'),
        deals: deals.docs.map((d) => ({ id: d.id, number: d.dealNumber, status: label(d.status as DealState) })),
      })
    },
  },
  {
    path: '/:id/act',
    method: 'post',
    handler: async (req) => {
      const user = staffUser(req)
      if (!user) return json({ error: 'Forbidden' }, 403)
      const body = (await req.json?.()) ?? {}
      const action = String(body.action) as DealAction
      if (!ORDER_LEVEL.includes(action)) return json({ error: 'Use the deal page for this step' }, 400)
      try {
        const id = Number(req.routeParams?.id)
        await actOnOrder(req.payload, { orderId: id, action, who: user, input: parseInput(body) })
        if (action === 'confirm_payment') {
          const order = await req.payload.findByID({ collection: 'orders', id, depth: 0, overrideAccess: true })
          await req.payload.update({
            collection: 'orders',
            id,
            data: { payment: { ...order.payment, confirmedAt: new Date().toISOString(), confirmedBy: user.id } },
            overrideAccess: true,
          })
        }
        return json({ ok: true })
      } catch (e) {
        if (e instanceof DealError) return json({ error: e.message }, 409)
        throw e
      }
    },
  },
]
