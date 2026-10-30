import type { Payload } from 'payload'

import { DISPLAY_CURRENCIES } from '@/domain/money'

const SOURCE = 'https://open.er-api.com/v6/latest/USD' // free, daily, attribution: exchangerate-api.com
const DAY = 24 * 60 * 60 * 1000

type Rates = Record<string, number>

/** Fetches fresh rates and stores them. Returns null if the service can't be reached. */
export async function refreshRates(payload: Payload): Promise<Rates | null> {
  try {
    const res = await fetch(SOURCE, { signal: AbortSignal.timeout(20_000) })
    const body = (await res.json()) as { result?: string; rates?: Rates }
    if (body.result !== 'success' || !body.rates) return null
    const rates: Rates = {}
    for (const c of DISPLAY_CURRENCIES) if (body.rates[c]) rates[c] = body.rates[c]
    await payload.updateGlobal({
      slug: 'currency-rates',
      overrideAccess: true,
      data: { rates, fetchedAt: new Date().toISOString(), source: 'open.er-api.com (ExchangeRate-API)' },
      context: { disableRevalidate: true },
    })
    return rates
  } catch (e) {
    payload.logger.warn(`Currency rates refresh failed: ${(e as Error).message}`)
    return null
  }
}

/**
 * Current rates per USD: manual overrides (Site Settings) win, then the latest
 * stored rates; refreshed when older than a day. USD is always 1.
 */
export async function getRates(payload: Payload, { refresh = true } = {}): Promise<Rates> {
  const stored = await payload.findGlobal({ slug: 'currency-rates', overrideAccess: true, depth: 0 })
  let rates = (stored.rates as Rates | null) ?? {}
  const stale = !stored.fetchedAt || Date.now() - new Date(stored.fetchedAt).getTime() > DAY
  if (refresh && stale) rates = (await refreshRates(payload)) ?? rates

  const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true, depth: 0 })
  for (const o of settings.currencyOverrides ?? []) if (o.currency && o.perUsd > 0) rates[o.currency] = o.perUsd
  return { ...rates, USD: 1 }
}
