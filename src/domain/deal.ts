/**
 * Secure Deal: the server-side state machine (spec 8). Pure: no Payload, no
 * React. Every step a deal can take is listed here, with who may take it.
 * Anything not in this table is impossible, whoever asks.
 *
 *   awaiting_quote ─(quote)→ awaiting_payment ─(proof)→ payment_review ─(confirm)→ paid
 *   paid ─→ preparing (BALTORO) ─(ship)→ shipped_to_buyer ─(deliver)→ delivered
 *   paid ─→ awaiting_shipment (seller) ─ Route A → shipped_to_baltoro → received_at_baltoro
 *          → inspected → shipped_to_buyer;  Route B → shipped_to_buyer
 *   delivered ─(accept | auto-accept)→ accepted ─→ payout_due ─(release)→ completed
 *   delivered ─(report)→ disputed ─(resolve)→ accepted | refund_due
 *   refund_due ─(record refund)→ refunded;   awaiting_* ─(expire | cancel)→ cancelled
 */

export const DEAL_STATES = [
  'awaiting_quote',
  'awaiting_payment',
  'payment_review',
  'paid',
  'preparing',
  'awaiting_shipment',
  'shipped_to_baltoro',
  'received_at_baltoro',
  'inspected',
  'inspection_failed',
  'shipped_to_buyer',
  'delivered',
  'accepted',
  'disputed',
  'payout_due',
  'completed',
  'refund_due',
  'refunded',
  'cancelled',
] as const
export type DealState = (typeof DEAL_STATES)[number]

export type Actor = 'buyer' | 'seller' | 'staff' | 'owner' | 'system'

export const DEAL_ACTIONS = [
  'set_shipping_quote',
  'submit_payment_proof',
  'reject_payment_proof',
  'confirm_payment',
  'start_preparing',
  'request_seller_shipment',
  'ship_to_baltoro',
  'receive_at_baltoro',
  'pass_inspection',
  'fail_inspection',
  'ship_to_buyer',
  'mark_delivered',
  'accept',
  'auto_accept',
  'report_problem',
  'resolve_release',
  'resolve_refund',
  'mark_payout_due',
  'release_payout',
  'complete',
  'record_refund',
  'cancel',
  'expire',
  'seller_missed_deadline',
] as const
export type DealAction = (typeof DEAL_ACTIONS)[number]

type Rule = { from: DealState[]; to: DealState; by: Actor[]; house?: boolean; route?: 'A' | 'B' }

/** The complete rulebook. `house: true` = BALTORO's own stones only; false = other sellers only. */
export const RULES: Record<DealAction, Rule> = {
  set_shipping_quote: { from: ['awaiting_quote'], to: 'awaiting_payment', by: ['owner', 'staff'] },
  submit_payment_proof: { from: ['awaiting_payment'], to: 'payment_review', by: ['buyer'] },
  reject_payment_proof: { from: ['payment_review'], to: 'awaiting_payment', by: ['owner'] },
  confirm_payment: { from: ['payment_review', 'awaiting_payment'], to: 'paid', by: ['owner'] },
  start_preparing: { from: ['paid'], to: 'preparing', by: ['system', 'owner', 'staff'], house: true },
  request_seller_shipment: { from: ['paid'], to: 'awaiting_shipment', by: ['system', 'owner'], house: false },
  ship_to_baltoro: { from: ['awaiting_shipment'], to: 'shipped_to_baltoro', by: ['seller'], house: false, route: 'A' },
  receive_at_baltoro: { from: ['shipped_to_baltoro'], to: 'received_at_baltoro', by: ['owner', 'staff'], house: false },
  pass_inspection: { from: ['received_at_baltoro'], to: 'inspected', by: ['owner', 'staff'], house: false },
  fail_inspection: { from: ['received_at_baltoro'], to: 'inspection_failed', by: ['owner', 'staff'], house: false },
  ship_to_buyer: {
    from: ['preparing', 'inspected', 'awaiting_shipment'],
    to: 'shipped_to_buyer',
    by: ['owner', 'staff', 'seller'],
  },
  mark_delivered: { from: ['shipped_to_buyer'], to: 'delivered', by: ['owner', 'staff', 'system'] },
  accept: { from: ['delivered'], to: 'accepted', by: ['buyer'] },
  auto_accept: { from: ['delivered'], to: 'accepted', by: ['system'] },
  report_problem: { from: ['delivered'], to: 'disputed', by: ['buyer'] },
  resolve_release: { from: ['disputed'], to: 'accepted', by: ['owner'] },
  resolve_refund: { from: ['disputed', 'inspection_failed'], to: 'refund_due', by: ['owner'] },
  mark_payout_due: { from: ['accepted'], to: 'payout_due', by: ['system', 'owner'], house: false },
  release_payout: { from: ['payout_due'], to: 'completed', by: ['owner'], house: false },
  complete: { from: ['accepted'], to: 'completed', by: ['system', 'owner'], house: true },
  record_refund: { from: ['refund_due'], to: 'refunded', by: ['owner'] },
  cancel: { from: ['awaiting_quote', 'awaiting_payment', 'payment_review'], to: 'cancelled', by: ['buyer', 'owner'] },
  expire: { from: ['awaiting_quote', 'awaiting_payment'], to: 'cancelled', by: ['system'] },
  seller_missed_deadline: { from: ['awaiting_shipment'], to: 'refund_due', by: ['system', 'owner'], house: false },
}

export type DealContext = { state: DealState; isHouse: boolean; route: 'A' | 'B' | null }

export type CheckResult = { ok: true; to: DealState } | { ok: false; reason: string }

/** Can `actor` take `action` on this deal right now? */
export function check(deal: DealContext, action: DealAction, actor: Actor): CheckResult {
  const rule = RULES[action]
  if (!rule) return { ok: false, reason: `Unknown action ${action}` }
  if (!rule.from.includes(deal.state)) return { ok: false, reason: `Not possible while the deal is ${label(deal.state)}.` }
  if (!rule.by.includes(actor)) return { ok: false, reason: 'You are not allowed to take this step.' }
  if (rule.house === true && !deal.isHouse) return { ok: false, reason: 'Only for BALTORO stones.' }
  if (rule.house === false && deal.isHouse) return { ok: false, reason: 'Not for BALTORO stones.' }
  if (rule.route && deal.route !== rule.route) return { ok: false, reason: `Only for Route ${rule.route}.` }
  // A seller may ship straight to the buyer only on Route B; BALTORO ships everything else
  if (action === 'ship_to_buyer') {
    if (actor === 'seller' && (deal.isHouse || deal.route !== 'B' || deal.state !== 'awaiting_shipment'))
      return { ok: false, reason: 'Ship this stone to BALTORO first.' }
    if (actor !== 'seller' && deal.state === 'awaiting_shipment')
      return { ok: false, reason: 'Waiting for the seller to ship.' }
  }
  return { ok: true, to: rule.to }
}

/** Actions this actor could take now (for buttons in the admin and account areas). */
export function available(deal: DealContext, actor: Actor): DealAction[] {
  return DEAL_ACTIONS.filter((a) => check(deal, a, actor).ok)
}

export const TERMINAL: DealState[] = ['completed', 'refunded', 'cancelled']

const LABELS: Record<DealState, string> = {
  awaiting_quote: 'waiting for a shipping quote',
  awaiting_payment: 'waiting for payment',
  payment_review: 'checking your payment',
  paid: 'paid',
  preparing: 'being prepared',
  awaiting_shipment: 'waiting for the seller to ship',
  shipped_to_baltoro: 'on its way to BALTORO',
  received_at_baltoro: 'at BALTORO for inspection',
  inspected: 'inspected by BALTORO',
  inspection_failed: 'not matching its listing',
  shipped_to_buyer: 'on its way to you',
  delivered: 'delivered',
  accepted: 'accepted',
  disputed: 'under review',
  payout_due: 'accepted',
  completed: 'completed',
  refund_due: 'being refunded',
  refunded: 'refunded',
  cancelled: 'cancelled',
}
export const label = (s: DealState) => LABELS[s]

/** Step tracker for the buyer (spec 8): where the deal is in the four Secure Deal steps. */
export function buyerStep(state: DealState): 0 | 1 | 2 | 3 | 4 {
  if (['awaiting_quote', 'awaiting_payment', 'payment_review'].includes(state)) return 1
  if (['paid', 'preparing', 'awaiting_shipment', 'shipped_to_baltoro', 'received_at_baltoro', 'inspected', 'shipped_to_buyer'].includes(state))
    return 2
  if (['delivered', 'disputed'].includes(state)) return 3
  if (['accepted', 'payout_due', 'completed'].includes(state)) return 4
  return 0
}

/** Money is integer minor units. Commission rounds half up; payout never negative. */
export function payout(subtotal: number, commissionPercent: number, fees = 0) {
  if (!Number.isInteger(subtotal) || subtotal < 0) throw new Error('Subtotal must be a non-negative integer')
  if (commissionPercent < 0 || commissionPercent > 100) throw new Error('Commission must be 0–100%')
  const commission = Math.round((subtotal * commissionPercent) / 100)
  return { commission, payout: Math.max(0, subtotal - commission - fees) }
}

/** Deadlines, in milliseconds since epoch. The inspection clock starts at delivery, never in transit. */
export function deadlines(
  settings: { reservationHours: number; shipDeadlineDays: number; inspectionDays: number },
  at: { placedAt?: number; paidAt?: number; deliveredAt?: number },
) {
  const H = 3600_000
  return {
    reservedUntil: at.placedAt !== undefined ? at.placedAt + settings.reservationHours * H : null,
    shipBy: at.paidAt !== undefined ? at.paidAt + settings.shipDeadlineDays * 24 * H : null,
    inspectionEndsAt: at.deliveredAt !== undefined ? at.deliveredAt + settings.inspectionDays * 24 * H : null,
    reminderAt: at.deliveredAt !== undefined ? at.deliveredAt + settings.inspectionDays * 24 * H - 24 * H : null,
  }
}

/** "Waiting for payment": sentence case for display. */
export const statusText = (s: DealState) => {
  const l = LABELS[s]
  return l[0].toUpperCase() + l.slice(1)
}
