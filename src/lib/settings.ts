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
    return { inspectionDays: s.inspectionDays ?? 7 }
  },
  ['marketplace-public-facts'],
  { tags: ['global_marketplace-settings'] },
)
