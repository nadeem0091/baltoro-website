/**
 * The owner's insured-shipping table (Marketplace Settings): the first row whose countries
 * include the buyer's (or "*") and whose value cap is not exceeded wins. Pure, so checkout,
 * the bag and the stone page all read it the same way (Update 02+03 E1/E2).
 */
export type ShippingRow = {
  zone?: string | null
  countries: string
  upToValueUsd?: number | null
  feeUsd: number
  daysMin?: number | null
  daysMax?: number | null
}

export function matchShipping<R extends ShippingRow>(rows: R[], country: string, valueUsd: number): R | null {
  const c = country.trim().toUpperCase()
  if (!c) return null
  for (const r of rows) {
    const list = r.countries.split(',').map((x) => x.trim().toUpperCase())
    if (!list.includes(c) && !list.includes('*')) continue
    if (typeof r.upToValueUsd === 'number' && valueUsd > r.upToValueUsd) continue
    return r
  }
  return null
}

/** "3–5" business days, or null until both ends are set. */
export function deliveryDays(r: Pick<ShippingRow, 'daysMin' | 'daysMax'> | null): string | null {
  if (!r || !r.daysMin || !r.daysMax) return null
  const lo = Math.min(r.daysMin, r.daysMax)
  const hi = Math.max(r.daysMin, r.daysMax)
  return lo === hi ? `${lo}` : `${lo}–${hi}`
}
