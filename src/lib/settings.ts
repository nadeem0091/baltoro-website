import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { SiteSetting } from '@/payload-types'

import { getCachedGlobal } from '@/utilities/getGlobals'

/** Public site settings (brand, contacts, announcement, trust line). */
export async function getSiteSettings(): Promise<SiteSetting> {
  return getCachedGlobal('site-settings', 0)()
}

/**
 * The few marketplace rules buyers are told about (e.g. the inspection period).
 * Marketplace Settings are staff-only, so pick public values explicitly here.
 */
export const getPublicMarketplaceFacts = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const s = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
    return {
      inspectionDays: s.inspectionDays ?? 7,
      menuShowAllTypes: Boolean(s.menuShowAllTypes),
      allowRouteB: Boolean(s.allowRouteB),
      // The owner's insured-shipping table: public on purpose (stone pages and the bag show it, E1/E2)
      shipping: (s.shippingFees ?? []).map((r) => ({
        zone: r.zone,
        countries: r.countries,
        upToValueUsd: r.upToValueUsd ?? null,
        feeUsd: r.feeUsd,
        daysMin: r.daysMin ?? null,
        daysMax: r.daysMax ?? null,
      })),
    }
  },
  ['marketplace-public-facts'],
  { tags: ['global_marketplace-settings'] },
)

/** Display rates per USD for the currency switcher (owner overrides win). Cached; no live fetch here. */
export const getDisplayRates = unstable_cache(
  async (): Promise<Record<string, number>> => {
    const payload = await getPayload({ config: configPromise })
    const [stored, site] = await Promise.all([
      payload.findGlobal({ slug: 'currency-rates', overrideAccess: true, depth: 0 }),
      payload.findGlobal({ slug: 'site-settings', overrideAccess: true, depth: 0 }),
    ])
    const rates: Record<string, number> = { ...((stored.rates as Record<string, number> | null) ?? {}) }
    for (const o of site.currencyOverrides ?? []) if (o.currency && o.perUsd > 0) rates[o.currency] = o.perUsd
    return { ...rates, USD: 1 }
  },
  ['display-rates'],
  { tags: ['global_currency-rates', 'global_site-settings'], revalidate: 3600 },
)
