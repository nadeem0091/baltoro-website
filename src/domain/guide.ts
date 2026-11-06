/**
 * Gem Guide rules (Update 02+03 F). Pure functions: no Payload or React imports.
 *
 * - Citations: every row cites sources by short key ("gia-aquamarine, gemdat-beryl").
 * - Price rows: indicative ranges in integer minor units (cents) per carat, gram or kg.
 * - Visibility: Public / Trade members only / Hidden, per guide or from the global setting.
 * - BALTORO market data: median and range per carat from completed deals, shown only when
 *   at least N deals exist, never one deal on its own.
 */

export const GUIDE_STATUSES = ['draft', 'review', 'published'] as const
export type GuideStatus = (typeof GUIDE_STATUSES)[number]

export const PRICE_VISIBILITY = ['public', 'trade', 'hidden'] as const
export type PriceVisibility = (typeof PRICE_VISIBILITY)[number]

export const QUALITY_TIERS = ['commercial', 'good', 'fine', 'exceptional'] as const
export type QualityTier = (typeof QUALITY_TIERS)[number]
export const TIER_LABEL: Record<QualityTier, string> = {
  commercial: 'Commercial',
  good: 'Good',
  fine: 'Fine',
  exceptional: 'Exceptional',
}

export const SIZE_BANDS = ['any', 'under-1', '1-3', '3-5', '5-10', '10-plus'] as const
export type SizeBand = (typeof SIZE_BANDS)[number]
export const SIZE_LABEL: Record<SizeBand, string> = {
  any: 'All sizes',
  'under-1': 'Under 1 ct',
  '1-3': '1–3 ct',
  '3-5': '3–5 ct',
  '5-10': '5–10 ct',
  '10-plus': '10 ct and over',
}

export const PRICE_UNITS = ['carat', 'gram', 'kg'] as const
export type PriceUnit = (typeof PRICE_UNITS)[number]
export const UNIT_LABEL: Record<PriceUnit, string> = { carat: 'per ct', gram: 'per g', kg: 'per kg' }

export const CONFIDENCE = ['high', 'medium', 'low'] as const
export type Confidence = (typeof CONFIDENCE)[number]

export const TREATMENT_STATES = ['either', 'treated', 'untreated', 'unknown'] as const
export type TreatmentState = (typeof TREATMENT_STATES)[number]
export const TREATMENT_LABEL: Record<TreatmentState, string> = {
  either: 'Treated or not',
  treated: 'Heated / treated',
  untreated: 'Untreated',
  unknown: 'Not stated',
}

/** Months a review stays current before the guide is due again (spec F1: 12 months). */
export const REVIEW_MONTHS = 12

/** "gia-aquamarine, gemdat-beryl" → ['gia-aquamarine', 'gemdat-beryl'] (trimmed, no repeats). */
export function parseCite(cite: string | null | undefined): string[] {
  if (!cite) return []
  return [...new Set(cite.split(/[,;\s]+/).map((k) => k.trim().toLowerCase()).filter(Boolean))]
}

/** A source key: lower-case letters, digits and dashes, 2–48 characters. */
export const validSourceKey = (key: string) => /^[a-z0-9][a-z0-9-]{1,47}$/.test(key)

/** Keys cited somewhere in the guide that are not in its source list. */
export function unknownCites(cited: (string | null | undefined)[], sourceKeys: string[]): string[] {
  const known = new Set(sourceKeys.map((k) => k.toLowerCase()))
  return [...new Set(cited.flatMap(parseCite))].filter((k) => !known.has(k))
}

/**
 * Numbers each source in the order it is first cited on the page (then any never cited),
 * so footnotes read 1, 2, 3… down the page.
 */
export function numberSources(citedInOrder: (string | null | undefined)[], sourceKeys: string[]): Map<string, number> {
  const known = new Set(sourceKeys.map((k) => k.toLowerCase()))
  const order = new Map<string, number>()
  for (const k of citedInOrder.flatMap(parseCite)) if (known.has(k) && !order.has(k)) order.set(k, order.size + 1)
  for (const k of sourceKeys.map((s) => s.toLowerCase())) if (!order.has(k)) order.set(k, order.size + 1)
  return order
}

/** The visibility that applies to one guide's price table. */
export function effectiveVisibility(perGuide: string | null | undefined, global: string | null | undefined): PriceVisibility {
  const ok = (v: unknown): v is PriceVisibility => PRICE_VISIBILITY.includes(v as PriceVisibility)
  if (ok(perGuide)) return perGuide
  if (ok(global)) return global
  return 'hidden'
}

/** May this viewer see the price table? Staff always; trade members when set to trade. */
export function canSeePrices(visibility: PriceVisibility, viewer: { staff: boolean; trade: boolean }): boolean {
  if (viewer.staff) return true
  if (visibility === 'public') return true
  if (visibility === 'trade') return viewer.trade
  return false
}

export type PriceRowInput = { low?: number | null; high?: number | null; currency?: string | null }

/** Problems with one price row, in plain words (empty when it is fine). */
export function priceRowProblems(r: PriceRowInput): string[] {
  const out: string[] = []
  const isInt = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0
  if (!isInt(r.low)) out.push('The low price must be a whole number of cents, 0 or more.')
  if (!isInt(r.high)) out.push('The high price must be a whole number of cents, 0 or more.')
  if (isInt(r.low) && isInt(r.high) && (r.low as number) > (r.high as number)) out.push('The low price is above the high price.')
  if (r.currency && !/^[A-Z]{3}$/.test(r.currency)) out.push('Currency must be a 3-letter code like USD.')
  return out
}

/** The date a review falls due again: the review date plus 12 months. */
export function reviewDue(lastReviewed: string | Date, months = REVIEW_MONTHS): string {
  const d = new Date(lastReviewed)
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + months)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return d.toISOString()
}

/** "November 2026": how the reviewed and as-of dates are shown. */
export function monthYear(date: string | Date | null | undefined): string | null {
  if (!date) return null
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

/** Whole currency units for a guide range, e.g. 12000 cents → "$120"; ranges are never shown in cents. */
export function formatRangeAmount(minor: number, currency = 'USD'): string {
  const major = Math.round(minor / 100)
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(major)
  } catch {
    return `${currency} ${major.toLocaleString('en-US')}`
  }
}

/** "$120–$450 per ct", or a single "$450 per ct" when both ends match. */
export function formatRange(low: number, high: number, currency = 'USD', unit: PriceUnit = 'carat'): string {
  const a = formatRangeAmount(low, currency)
  const b = formatRangeAmount(high, currency)
  return `${a === b ? a : `${a}–${b}`} ${UNIT_LABEL[unit]}`
}

// ── BALTORO market data (F2, reused by G3) ─────────────────────────────

export const MARKET_DATA_FLOOR = 3

export type SaleSample ={ totalMinor: number; carats: number; currency: string }
export type MarketSummary = { count: number; currency: string; medianPerCt: number; lowPerCt: number; highPerCt: number }

/** Median of a sorted-or-not list of numbers (the mean of the middle two for even lengths). */
export function median(values: number[]): number {
  if (!values.length) throw new Error('median of an empty list')
  const s = [...values].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2)
}

/**
 * Aggregates completed sales into a per-carat median and range, in one currency.
 * Returns null below `minDeals`, so a single sale can never be read off the page.
 * Sales without a usable carat weight or in another currency are left out.
 */
export function summarizeSales(sales: SaleSample[], minDeals: number, currency = 'USD'): MarketSummary | null {
  const perCt = sales
    .filter((s) => s.currency === currency && s.carats > 0 && Number.isFinite(s.carats) && Number.isInteger(s.totalMinor) && s.totalMinor > 0)
    .map((s) => Math.round(s.totalMinor / s.carats))
  // Never fewer than 3, whatever the setting says: one or two sales could be read off the range
  const floor = Math.max(MARKET_DATA_FLOOR, Math.floor(minDeals))
  if (perCt.length < floor) return null
  return { count: perCt.length, currency, medianPerCt: median(perCt), lowPerCt: Math.min(...perCt), highPerCt: Math.max(...perCt) }
}

/**
 * Every "cite" value in a guide, in page order. Works on the stored document and on the page
 * view alike (the view keeps the properties' citation as `propertiesCite`).
 */
export function collectCites(g: Record<string, unknown>): string[] {
  const rows = (k: string) => ((g[k] ?? []) as { cite?: string | null }[]).map((r) => r?.cite ?? '')
  const group = (k: string) => ((g[k] as { cite?: string | null } | undefined)?.cite ?? '')
  const str = (k: string) => (typeof g[k] === 'string' ? (g[k] as string) : '')
  return [
    group('glance'),
    str('aboutCite'),
    group('properties') || str('propertiesCite'),
    ...rows('types'),
    ...rows('localities'),
    ...rows('prices'),
    ...rows('treatments'),
    ...rows('imitations'),
    str('qualityCite'),
    str('careCite'),
    str('folkloreCite'),
    ...rows('faq'),
  ]
}
