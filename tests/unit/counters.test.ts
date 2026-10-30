import { describe, expect, it } from 'vitest'

import { shippingFeeUsd, linePrice } from '@/lib/commerce/checkout'
import { maxSuffix } from '@/lib/counters'

describe('numbering', () => {
  it('finds the highest number even when some were deleted', () => {
    expect(maxSuffix(['BAL-2026-00001', 'BAL-2026-00007', 'BAL-2026-00003'])).toBe(7)
    expect(maxSuffix(['BAL-AQ-00024', 'BAL-RU-00031', null])).toBe(31)
    expect(maxSuffix([])).toBe(0)
  })
})

describe('checkout pricing', () => {
  it('prices each unit from the server copy of the stone', () => {
    expect(linePrice({ price: 185000, pricingUnit: 'stone', carats: 4.21, grams: null })).toBe(185000)
    expect(linePrice({ price: 4500, pricingUnit: 'carat', carats: 12.4, grams: null })).toBe(55800)
    expect(linePrice({ price: 1400, pricingUnit: 'gram', carats: null, grams: 46 })).toBe(64400)
    expect(linePrice({ price: 1400, pricingUnit: 'carat', carats: null, grams: null })).toBeNull()
  })

  it('uses the first matching shipping rule, or asks for a quote', () => {
    const rules = [
      { countries: 'US, CA', upToValueUsd: 5000, feeUsd: 45 },
      { countries: 'US, CA', feeUsd: 90 },
      { countries: '*', feeUsd: 120 },
    ]
    expect(shippingFeeUsd(rules, 'us', 1850)).toBe(45)
    expect(shippingFeeUsd(rules, 'CA', 12000)).toBe(90)
    expect(shippingFeeUsd(rules, 'AE', 100)).toBe(120)
    expect(shippingFeeUsd([], 'US', 100)).toBeNull()
    expect(shippingFeeUsd([{ countries: 'GB', feeUsd: 50 }], 'US', 100)).toBeNull()
  })
})
