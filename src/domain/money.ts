/**
 * Money is stored as integers in minor units (cents, paisa) with an ISO code.
 * Never use floating point for amounts that are charged or paid out.
 */

export const LISTING_CURRENCIES = ['USD', 'PKR'] as const
export type ListingCurrency = (typeof LISTING_CURRENCIES)[number]

export const DISPLAY_CURRENCIES = ['USD', 'EUR', 'GBP', 'AED', 'HKD', 'CNY', 'THB', 'INR', 'PKR'] as const
export type DisplayCurrency = (typeof DISPLAY_CURRENCIES)[number]

/** All supported currencies use 2 decimal places. */
export const MINOR_DIGITS = 2
const FACTOR = 10 ** MINOR_DIGITS

export function toMinor(major: number): number {
  if (!Number.isFinite(major)) throw new Error('Amount must be a finite number')
  return Math.round(major * FACTOR)
}

export function fromMinor(minor: number): number {
  return minor / FACTOR
}

/** Parses user input like "1,250.50" or "1250" into minor units. Returns null if invalid. */
export function parseMajorInput(input: string): number | null {
  const cleaned = input.replace(/[,\s]/g, '')
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null
  const [whole, frac = ''] = cleaned.split('.')
  return Number(whole) * FACTOR + Number(frac.padEnd(MINOR_DIGITS, '0'))
}

export function formatMoney(
  minor: number,
  currency: string,
  opts: { locale?: string; maximumFractionDigits?: number } = {},
): string {
  const value = fromMinor(minor)
  // Whole amounts show no decimals ($1,850); anything else shows both ($1,250.50)
  const digits = opts.maximumFractionDigits ?? (minor % 100 === 0 ? 0 : MINOR_DIGITS)
  return new Intl.NumberFormat(opts.locale ?? 'en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

/** Price per carat in minor units, rounded half-up. */
export function perCaratMinor(priceMinor: number, carats: number): number | null {
  if (!carats || carats <= 0) return null
  return Math.round(priceMinor / carats)
}
