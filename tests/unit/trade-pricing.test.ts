import { describe, expect, it } from 'vitest'

import { tierOf, tradeUnitPrice, type Tier } from '@/lib/trade/pricing'
import type { User } from '@/payload-types'

const trade: Tier = { id: 1, name: 'Trade', rank: 1, houseDiscountPercent: 10 }
const plus: Tier = { id: 2, name: 'Trade Plus', rank: 2, houseDiscountPercent: 15 }
const tiers = [trade, plus]
const house = { id: 9, isHouse: true } as never
const other = { id: 8, isHouse: false } as never

const stone = (prices: { tier: number; price: number }[], extra: object = {}) => ({
  price: 100000,
  priceOnRequest: false,
  trade: { prices },
  seller: other,
  ...extra,
})

describe('trade tiers', () => {
  it('only approved, active trade buyers have a tier', () => {
    const base = { id: 1, accountStatus: 'active', tradeTier: 2 } as unknown as User
    expect(tierOf({ ...base, roles: ['buyer'] }, tiers)).toBeNull()
    expect(tierOf({ ...base, roles: ['buyer', 'trade'] }, tiers)?.name).toBe('Trade Plus')
    expect(tierOf({ ...base, roles: ['trade'], accountStatus: 'suspended' } as User, tiers)).toBeNull()
    expect(tierOf(null, tiers)).toBeNull()
  })

  it('uses the tier’s own price, or a cheaper lower tier price', () => {
    const s = stone([
      { tier: 1, price: 80000 },
      { tier: 2, price: 75000 },
    ])
    expect(tradeUnitPrice(s, trade, tiers)).toBe(80000)
    expect(tradeUnitPrice(s, plus, tiers)).toBe(75000)
    // Trade Plus never pays more than Trade
    expect(tradeUnitPrice(stone([{ tier: 1, price: 70000 }, { tier: 2, price: 90000 }]), plus, tiers)).toBe(70000)
    // A lower tier never gets a higher tier's price
    expect(tradeUnitPrice(stone([{ tier: 2, price: 75000 }]), trade, tiers)).toBeNull()
  })

  it('house discount applies only to BALTORO stones without a trade price', () => {
    expect(tradeUnitPrice(stone([], { seller: house }), trade, tiers)).toBe(90000)
    expect(tradeUnitPrice(stone([], { seller: other }), trade, tiers)).toBeNull()
    expect(tradeUnitPrice(stone([{ tier: 1, price: 95000 }], { seller: house }), trade, tiers)).toBe(95000)
  })

  it('never returns a "trade" price at or above the listed price, or for no tier', () => {
    expect(tradeUnitPrice(stone([{ tier: 1, price: 100000 }]), trade, tiers)).toBeNull()
    expect(tradeUnitPrice(stone([{ tier: 1, price: 80000 }]), null, tiers)).toBeNull()
  })
})
