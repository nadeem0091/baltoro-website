import { describe, expect, it } from 'vitest'

import { available, check, deadlines, payout, RULES, DEAL_ACTIONS, type DealContext } from '@/domain/deal'

const house = (state: DealContext['state']): DealContext => ({ state, isHouse: true, route: null })
const sellerA = (state: DealContext['state']): DealContext => ({ state, isHouse: false, route: 'A' })
const sellerB = (state: DealContext['state']): DealContext => ({ state, isHouse: false, route: 'B' })

describe('Secure Deal state machine', () => {
  it('walks a BALTORO stone from payment to completion', () => {
    const steps: [DealContext['state'], Parameters<typeof check>[1], Parameters<typeof check>[2]][] = [
      ['awaiting_payment', 'submit_payment_proof', 'buyer'],
      ['payment_review', 'confirm_payment', 'owner'],
      ['paid', 'start_preparing', 'system'],
      ['preparing', 'ship_to_buyer', 'staff'],
      ['shipped_to_buyer', 'mark_delivered', 'staff'],
      ['delivered', 'accept', 'buyer'],
      ['accepted', 'complete', 'system'],
    ]
    for (const [state, action, actor] of steps) expect(check(house(state), action, actor).ok).toBe(true)
  })

  it('only the Owner confirms payments', () => {
    for (const actor of ['buyer', 'seller', 'staff', 'system'] as const)
      expect(check(house('payment_review'), 'confirm_payment', actor).ok).toBe(false)
  })

  it('the seller is never told to ship before payment is confirmed', () => {
    for (const state of ['awaiting_quote', 'awaiting_payment', 'payment_review'] as const) {
      expect(check(sellerA(state), 'request_seller_shipment', 'system').ok).toBe(false)
      expect(check(sellerA(state), 'ship_to_baltoro', 'seller').ok).toBe(false)
    }
  })

  it('Route A sellers ship to BALTORO; only Route B sellers ship to the buyer', () => {
    expect(check(sellerA('awaiting_shipment'), 'ship_to_buyer', 'seller').ok).toBe(false)
    expect(check(sellerA('awaiting_shipment'), 'ship_to_baltoro', 'seller').ok).toBe(true)
    expect(check(sellerB('awaiting_shipment'), 'ship_to_buyer', 'seller').ok).toBe(true)
    expect(check(sellerB('awaiting_shipment'), 'ship_to_baltoro', 'seller').ok).toBe(false)
  })

  it('only the buyer accepts or reports, and only after delivery', () => {
    expect(check(house('shipped_to_buyer'), 'accept', 'buyer').ok).toBe(false)
    expect(check(house('delivered'), 'accept', 'seller').ok).toBe(false)
    expect(check(house('delivered'), 'accept', 'staff').ok).toBe(false)
    expect(check(house('delivered'), 'report_problem', 'buyer').ok).toBe(true)
    expect(check(house('delivered'), 'auto_accept', 'system').ok).toBe(true)
    expect(check(house('delivered'), 'auto_accept', 'buyer').ok).toBe(false)
  })

  it('a disputed deal is never paid out or completed until resolved', () => {
    expect(check(sellerA('disputed'), 'release_payout', 'owner').ok).toBe(false)
    expect(check(sellerA('disputed'), 'mark_payout_due', 'system').ok).toBe(false)
    expect(check(house('disputed'), 'complete', 'system').ok).toBe(false)
  })

  it('BALTORO stones have no payout step; other sellers have no "complete" shortcut', () => {
    expect(check(house('accepted'), 'mark_payout_due', 'system').ok).toBe(false)
    expect(check(sellerA('accepted'), 'complete', 'system').ok).toBe(false)
  })

  it('finished deals allow nothing at all', () => {
    for (const state of ['completed', 'refunded', 'cancelled'] as const)
      for (const actor of ['buyer', 'seller', 'staff', 'owner', 'system'] as const) {
        expect(available(house(state), actor)).toEqual([])
        expect(available(sellerA(state), actor)).toEqual([])
      }
  })

  it('every rule leads somewhere real', () => {
    for (const a of DEAL_ACTIONS) expect(RULES[a].from.length).toBeGreaterThan(0)
  })
})

describe('money and deadlines', () => {
  it('computes commission and payout in integers', () => {
    expect(payout(185000, 10)).toEqual({ commission: 18500, payout: 166500 })
    expect(payout(99999, 12.5)).toEqual({ commission: 12500, payout: 87499 })
    expect(payout(1000, 10, 5000)).toEqual({ commission: 100, payout: 0 })
    expect(() => payout(10.5, 10)).toThrow()
    expect(() => payout(1000, 120)).toThrow()
  })

  it('starts the inspection clock at delivery', () => {
    const d = deadlines({ reservationHours: 48, shipDeadlineDays: 5, inspectionDays: 7 }, { deliveredAt: 0 })
    expect(d.inspectionEndsAt).toBe(7 * 24 * 3600_000)
    expect(d.reminderAt).toBe(6 * 24 * 3600_000)
    expect(d.reservedUntil).toBeNull()
  })
})
