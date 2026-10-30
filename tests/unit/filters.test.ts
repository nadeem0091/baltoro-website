import { describe, expect, it } from 'vitest'

import { buildTitle, plural } from '@/collections/Stones/hooks'
import { totalUsdMinor } from '@/domain/pricing'
import { hasActiveFilters, parseFilters, toQueryString, toWhere } from '@/lib/catalog/filters'

const p = (q: string) => parseFilters(new URLSearchParams(q))

describe('collection filters', () => {
  it('parses a shareable URL', () => {
    const f = p('gem=aquamarine,ruby&form=cabochons&untreated=1&ct_min=2&price_max=3000&sort=price-asc&view=dealer&page=2')
    expect(f.gem).toEqual(['aquamarine', 'ruby'])
    expect(f.form).toEqual(['cabochon'])
    expect(f.untreated).toBe(true)
    expect(f.ctMin).toBe(2)
    expect(f.priceMax).toBe(3000)
    expect(f.sort).toBe('price-asc')
    expect(f.view).toBe('dealer')
    expect(f.page).toBe(2)
  })

  it('ignores junk and unknown values', () => {
    const f = p('gem=<script>&color=neon&sort=evil&page=-4&ct_min=abc&form=diamonds')
    expect(f.gem).toEqual([])
    expect(f.color).toEqual([])
    expect(f.form).toEqual([])
    expect(f.sort).toBe('recommended')
    expect(f.page).toBe(1)
    expect(f.ctMin).toBeNull()
  })

  it('round-trips through the URL', () => {
    const q = '?gem=aquamarine&color=blue&form=rough&untreated=1&price_min=100&sort=newest'
    expect(toQueryString(p(q.slice(1)))).toBe(q)
    expect(toQueryString(p(''))).toBe('')
  })

  it('never shows hidden, draft or pending stones', () => {
    for (const availability of ['', 'availability=all', 'availability=sold']) {
      const where = JSON.stringify(toWhere(p(availability)))
      for (const hidden of ['draft', 'pending', 'hidden', 'paused', 'rejected', 'changes'])
        expect(where).not.toContain(`"${hidden}"`)
    }
  })

  it('converts price filters to USD cents', () => {
    expect(JSON.stringify(toWhere(p('price_min=1250.5')))).toContain('"greater_than_equal":125050')
  })

  it('knows when filters are active', () => {
    expect(hasActiveFilters(p('sort=newest&view=dealer'))).toBe(false)
    expect(hasActiveFilters(p('untreated=1'))).toBe(true)
    expect(hasActiveFilters(p('gem=ruby'), { gem: ['ruby'] })).toBe(false)
  })
})

describe('normalized price', () => {
  const rates = { USD: 1, PKR: 280 }
  it('handles units and currencies', () => {
    expect(totalUsdMinor({ price: 185000, currency: 'USD', unit: 'stone' }, rates)).toBe(185000)
    expect(totalUsdMinor({ price: 4500, currency: 'USD', unit: 'carat', carats: 12.4 }, rates)).toBe(55800)
    expect(totalUsdMinor({ price: 2800000, currency: 'PKR', unit: 'lot' }, rates)).toBe(10000)
    expect(totalUsdMinor({ price: 100, currency: 'PKR', unit: 'stone' }, {})).toBeNull()
    expect(totalUsdMinor({ price: 100, currency: 'USD', unit: 'stone', priceOnRequest: true }, rates)).toBeNull()
  })
})

describe('automatic titles', () => {
  it('reads naturally', () => {
    expect(buildTitle({ gem: 'Aquamarine', shape: 'Oval', form: 'faceted', carats: 4.21 })).toBe('4.21 ct Oval Aquamarine')
    expect(buildTitle({ gem: 'Emerald', shape: 'Emerald', form: 'faceted', carats: 1.65 })).toBe(
      '1.65 ct Emerald-cut Emerald',
    )
    expect(buildTitle({ gem: 'Spinel', form: 'parcel', pieces: 24, carats: 18.4 })).toBe('Parcel of 24 Spinels, 18.40 ct')
    expect(plural('Ruby')).toBe('Rubies')
    expect(plural('Quartz')).toBe('Quartz')
  })
})
