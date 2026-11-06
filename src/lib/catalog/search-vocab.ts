import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { namesOf, type Vocabulary } from '@/domain/query'

/**
 * Everything search understands (Update 02+03 E4): gem names and trade names (Part B),
 * color families, shades and synonyms (Part C), places and spellings (Part D), treatments.
 * Public, approved entries only. Cached; refreshed when any of these lists change.
 */
export const getSearchVocabulary = unstable_cache(
  async (): Promise<Vocabulary> => {
    const payload = await getPayload({ config: configPromise })
    const all = { overrideAccess: false, depth: 0, limit: 5000, pagination: false } as const
    const [gems, families, shades, origins, treatments] = await Promise.all([
      payload.find({ collection: 'gem-types', ...all, select: { name: true, slug: true, aliases: true } }),
      payload.find({ collection: 'color-families', ...all, select: { name: true, slug: true } }),
      payload.find({ collection: 'color-shades', ...all, select: { name: true, slug: true, synonyms: true } }),
      payload.find({ collection: 'origins', ...all, select: { name: true, slug: true, aliases: true } }),
      payload.find({ collection: 'treatments', ...all, select: { name: true, slug: true } }),
    ])
    return {
      gems: gems.docs.map((g) => ({ slug: g.slug as string, label: g.name, names: namesOf(g.name, g.aliases ?? []) })),
      colors: families.docs.map((f) => ({ slug: f.slug as string, label: f.name, names: namesOf(f.name) })),
      shades: shades.docs.map((s) => ({ slug: s.slug as string, label: s.name, names: namesOf(s.name, s.synonyms ?? []) })),
      origins: origins.docs.map((o) => ({ slug: o.slug as string, label: o.name, names: namesOf(o.name, o.aliases ?? []) })),
      treatments: treatments.docs.map((t) => ({ slug: t.slug as string, label: t.name, names: [t.name] })),
    }
  },
  ['search-vocabulary'],
  { tags: ['gem-types', 'color-families', 'color-shades', 'origins', 'treatments'], revalidate: 3600 },
)
