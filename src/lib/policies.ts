import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { Policy } from '@/payload-types'

export type PolicyView = { slug: string; title: string; summary: string | null; group: 'buying' | 'marketplace' | 'legal'; body: string; draft: boolean; updatedAt: string }

export const getPolicies = unstable_cache(
  async (): Promise<PolicyView[]> => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({ collection: 'policies', overrideAccess: false, depth: 0, limit: 100, sort: 'title', pagination: false })
    return (res.docs as Policy[]).map((p) => ({
      slug: p.slug,
      title: p.title,
      summary: p.summary ?? null,
      group: (p.group as PolicyView['group']) ?? 'legal',
      body: p.body,
      draft: p.review !== 'reviewed',
      updatedAt: p.updatedAt,
    }))
  },
  ['policies'],
  { tags: ['policies'], revalidate: 3600 },
)

/** Numbers the policy text refers to as {name}, always from Marketplace Settings. */
export const getPolicyValues = unstable_cache(
  async (): Promise<Record<string, number>> => {
    const payload = await getPayload({ config: configPromise })
    const s = await payload.findGlobal({ slug: 'marketplace-settings', depth: 0, overrideAccess: true })
    return {
      reservationHours: s.reservationHours ?? 48,
      inspectionDays: s.inspectionDays ?? 7,
      shipDeadlineDays: s.shipDeadlineDays ?? 3,
      offerCheckoutHours: s.offerCheckoutHours ?? 48,
      commissionNew: s.commissionNew ?? s.commissionDefault ?? 0,
      commissionTrusted: s.commissionTrusted ?? s.commissionDefault ?? 0,
    }
  },
  ['policy-values'],
  { tags: ['global_marketplace-settings'], revalidate: 3600 },
)
