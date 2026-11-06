/**
 * Normalized price used for filtering and sorting across currencies and units.
 * Pure function; rates are "units of currency per 1 USD".
 */
export type PricingInput = {
  price: number | null | undefined // minor units in `currency`
  currency: string
  unit: string // stone | carat | gram | kg | lot
  carats?: number | null
  grams?: number | null
  priceOnRequest?: boolean | null
}

/** Total price of the listing in USD minor units, or null if it cannot be known. */
export function totalUsdMinor(input: PricingInput, ratesPerUsd: Record<string, number>): number | null {
  if (input.priceOnRequest || typeof input.price !== 'number') return null
  let total: number
  switch (input.unit) {
    case 'carat':
      if (!input.carats) return null
      total = input.price * input.carats
      break
    case 'gram':
      if (!input.grams) return null
      total = input.price * input.grams
      break
    case 'kg':
      if (!input.grams) return null
      total = (input.price * input.grams) / 1000
      break
    default:
      total = input.price
  }
  if (input.currency === 'USD') return Math.round(total)
  const rate = ratesPerUsd[input.currency]
  if (!rate || rate <= 0) return null
  return Math.round(total / rate)
}

/**
 * Recommended-sort score (spec 4.10): favors real photos (E9: above the drawn placeholder),
 * video, verified sellers and BALTORO Verified.
 */
export function rankScore(
  s: { hasPhotos?: boolean; hasVideo: boolean; sellerVerified: boolean; baltoroVerified: boolean; featured: boolean },
  weights: { photos?: number | null; video?: number | null; verifiedSeller?: number | null; baltoroVerified?: number | null },
): number {
  return (
    (s.hasPhotos ? (weights.photos ?? 3) : 0) +
    (s.hasVideo ? (weights.video ?? 3) : 0) +
    (s.sellerVerified ? (weights.verifiedSeller ?? 2) : 0) +
    (s.baltoroVerified ? (weights.baltoroVerified ?? 4) : 0) +
    (s.featured ? 5 : 0)
  )
}
