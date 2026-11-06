import { describe, expect, it } from 'vitest'

import { deliveryDays, matchShipping } from '@/domain/shipping'

const rows = [
  { zone: 'Pakistan', countries: 'PK', feeUsd: 10, daysMin: 2, daysMax: 4 },
  { zone: 'USA & Canada', countries: 'US, CA', upToValueUsd: 5000, feeUsd: 45, daysMin: 5, daysMax: 8 },
  { zone: 'USA & Canada, high value', countries: 'US, CA', feeUsd: 120 },
  { zone: 'Everywhere else', countries: '*', feeUsd: 60, daysMin: 7, daysMax: 7 },
]

describe('shipping table (E1/E2)', () => {
  it('takes the first row for the country and value', () => {
    expect(matchShipping(rows, 'us', 1850)?.feeUsd).toBe(45)
    expect(matchShipping(rows, 'CA', 12000)?.feeUsd).toBe(120)
    expect(matchShipping(rows, 'PK', 99999)?.feeUsd).toBe(10)
    expect(matchShipping(rows, 'DE', 300)?.zone).toBe('Everywhere else')
  })

  it('finds nothing without a country or a matching row', () => {
    expect(matchShipping(rows, '', 100)).toBeNull()
    expect(matchShipping(rows.slice(0, 2), 'DE', 100)).toBeNull()
  })

  it('says the delivery days only when both ends are set', () => {
    expect(deliveryDays(rows[0])).toBe('2–4')
    expect(deliveryDays(rows[3])).toBe('7')
    expect(deliveryDays(rows[2])).toBeNull()
    expect(deliveryDays({ daysMin: 9, daysMax: 3 })).toBe('3–9')
  })
})
