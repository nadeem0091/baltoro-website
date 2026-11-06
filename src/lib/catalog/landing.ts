import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

/** Public details for landing-page headers. Only public fields are selected. */
export const getGemTypeBySlug = unstable_cache(
  async (slug: string) => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'gem-types',
      overrideAccess: false,
      depth: 0,
      limit: 1,
      where: { slug: { equals: slug } },
      select: { name: true, slug: true, color: true, mohs: true, birthstone: true, summary: true, urduName: true },
    })
    return res.docs[0] ?? null
  },
  ['gem-type-by-slug'],
  { tags: ['gem-types'], revalidate: 3600 },
)

export const getOriginBySlug = unstable_cache(
  async (slug: string) => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'origins',
      overrideAccess: false,
      depth: 0,
      limit: 1,
      where: { slug: { equals: slug } },
      select: { name: true, slug: true, country: true, region: true, story: true, kind: true, lat: true, lng: true },
    })
    return res.docs[0] ?? null
  },
  ['origin-by-slug'],
  { tags: ['origins'], revalidate: 3600 },
)
