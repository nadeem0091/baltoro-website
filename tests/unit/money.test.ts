import { describe, expect, it } from 'vitest'

import { formatMoney, parseMajorInput, perCaratMinor, toMinor } from '@/domain/money'
import { keySpecs } from '@/lib/format'

describe('money in minor units', () => {
  it('parses what people type into exact integers', () => {
    expect(parseMajorInput('1250')).toBe(125000)
    expect(parseMajorInput('1,250.5')).toBe(125050)
    expect(parseMajorInput('0.07')).toBe(7)
    expect(parseMajorInput(' 48 000 ')).toBe(4800000)
  })

  it('rejects anything that is not a plain amount', () => {
    for (const bad of ['', '-5', '12.345', 'abc', '1e3', '12..3']) expect(parseMajorInput(bad)).toBeNull()
  })

  it('never drifts with floating point', () => {
    expect(toMinor(0.1 + 0.2)).toBe(30)
    expect(toMinor(1850)).toBe(185000)
  })

  it('formats for display', () => {
    expect(formatMoney(185000, 'USD')).toBe('$1,850')
    expect(formatMoney(125050, 'USD')).toBe('$1,250.50')
    expect(formatMoney(4800000, 'PKR')).toMatch(/48,000/)
  })

  it('computes price per carat', () => {
    expect(perCaratMinor(185000, 4.21)).toBe(43943)
    expect(perCaratMinor(185000, 0)).toBeNull()
  })
})

describe('key specs line', () => {
  it('reads like a lab report', () => {
    expect(
      keySpecs({
        carats: 4.21,
        grams: null,
        pieces: null,
        dimensions: { length: 11.2, width: 9.1, depth: 6.4 },
        shapeName: 'Oval',
      }),
    ).toBe('4.21 ct · 11.2 × 9.1 × 6.4 mm · Oval')
  })
})
