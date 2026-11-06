import { describe, expect, it } from 'vitest'

import {
  canSeePrices,
  collectCites,
  effectiveVisibility,
  formatRange,
  median,
  monthYear,
  numberSources,
  parseCite,
  priceRowProblems,
  reviewDue,
  summarizeSales,
  unknownCites,
  validSourceKey,
} from '@/domain/guide'

describe('guide citations', () => {
  it('reads keys separated by commas or spaces, once each', () => {
    expect(parseCite(' GIA-Aqua, gemdat-beryl;gia-aqua ')).toEqual(['gia-aqua', 'gemdat-beryl'])
    expect(parseCite(null)).toEqual([])
  })
  it('finds keys that are not in the source list', () => {
    expect(unknownCites(['a-1, b-2', 'c-3'], ['a-1', 'b-2'])).toEqual(['c-3'])
  })
  it('numbers sources in the order they are first cited, then the rest', () => {
    const n = numberSources(['b-2', 'a-1, b-2'], ['a-1', 'b-2', 'c-3'])
    expect([...n]).toEqual([
      ['b-2', 1],
      ['a-1', 2],
      ['c-3', 3],
    ])
  })
  it('collects citations from the document and the page view alike', () => {
    expect(collectCites({ glance: { cite: 'a-1' }, properties: { cite: 'b-2' }, faq: [{ cite: 'c-3' }] }).filter(Boolean)).toEqual(['a-1', 'b-2', 'c-3'])
    expect(collectCites({ propertiesCite: 'b-2' }).filter(Boolean)).toEqual(['b-2'])
  })
  it('accepts only simple source keys', () => {
    expect(validSourceKey('gia-aquamarine')).toBe(true)
    expect(validSourceKey('GIA aquamarine')).toBe(false)
    expect(validSourceKey('x')).toBe(false)
  })
})

describe('price guide visibility', () => {
  it('uses the guide setting, then the global one, and is Hidden by default', () => {
    expect(effectiveVisibility('public', 'hidden')).toBe('public')
    expect(effectiveVisibility(null, 'trade')).toBe('trade')
    expect(effectiveVisibility(undefined, undefined)).toBe('hidden')
    expect(effectiveVisibility('nonsense', null)).toBe('hidden')
  })
  it('shows prices to staff always, to trade members when Trade only, never when Hidden', () => {
    const anon = { staff: false, trade: false }
    const trade = { staff: false, trade: true }
    expect(canSeePrices('hidden', trade)).toBe(false)
    expect(canSeePrices('hidden', { staff: true, trade: false })).toBe(true)
    expect(canSeePrices('trade', anon)).toBe(false)
    expect(canSeePrices('trade', trade)).toBe(true)
    expect(canSeePrices('public', anon)).toBe(true)
  })
})

describe('price rows', () => {
  it('want whole cents, low not above high, and a currency code', () => {
    expect(priceRowProblems({ low: 10000, high: 20000, currency: 'USD' })).toEqual([])
    expect(priceRowProblems({ low: 30000, high: 20000 })).toHaveLength(1)
    expect(priceRowProblems({ low: 1.5, high: 20000 })).toHaveLength(1)
    expect(priceRowProblems({ low: 1, high: 2, currency: 'usd' })).toHaveLength(1)
  })
  it('format as whole dollars per unit', () => {
    expect(formatRange(12000, 45000)).toBe('$120–$450 per ct')
    expect(formatRange(45000, 45000)).toBe('$450 per ct')
    expect(formatRange(150, 300, 'USD', 'gram')).toBe('$2–$3 per g')
  })
})

describe('review dates', () => {
  it('fall due 12 months later, keeping the day where the month allows', () => {
    expect(reviewDue('2026-11-06T00:00:00.000Z')).toBe('2027-11-06T00:00:00.000Z')
    expect(reviewDue('2028-02-29T00:00:00.000Z')).toBe('2029-02-28T00:00:00.000Z')
  })
  it('show as month and year', () => {
    expect(monthYear('2026-11-06T00:00:00.000Z')).toBe('November 2026')
    expect(monthYear(null)).toBeNull()
  })
})

describe('BALTORO market data', () => {
  const sale = (usd: number, carats: number, currency = 'USD') => ({ totalMinor: usd * 100, carats, currency })
  it('takes the median of the middle values', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([1, 2, 3, 4])).toBe(3)
  })
  it('stays silent below the threshold, and never below 3 sales whatever the setting', () => {
    expect(summarizeSales([sale(100, 1), sale(200, 1)], 10)).toBeNull()
    expect(summarizeSales([sale(100, 1), sale(200, 1)], 1)).toBeNull()
    expect(summarizeSales([sale(100, 1), sale(200, 1), sale(300, 1)], 1)).not.toBeNull()
  })
  it('gives the median and range per carat, leaving out other currencies and missing weights', () => {
    const s = summarizeSales([sale(100, 1), sale(400, 2), sale(900, 3), sale(50, 0), sale(1000, 1, 'EUR')], 3)
    expect(s).toEqual({ count: 3, currency: 'USD', medianPerCt: 20000, lowPerCt: 10000, highPerCt: 30000 })
  })
})
