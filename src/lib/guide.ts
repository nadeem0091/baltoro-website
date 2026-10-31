import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { GemType } from '@/payload-types'

export type GuideView = {
  name: string
  slug: string
  color: string
  urduName: string | null
  mohs: string | null
  birthstone: string | null
  summary: string | null
  status: 'none' | 'draft' | 'published'
  species: string | null
  sections: { key: 'overview' | 'colors' | 'origins' | 'treatments' | 'care' | 'buying'; text: string }[]
  sources: string | null
}

const SECTIONS = ['overview', 'colors', 'origins', 'treatments', 'care', 'buying'] as const

export function toGuideView(g: GemType): GuideView {
  const guide = g.guide ?? {}
  return {
    name: g.name,
    slug: g.slug ?? '',
    color: g.color,
    urduName: g.urduName ?? null,
    mohs: g.mohs ?? null,
    birthstone: g.birthstone ?? null,
    summary: g.summary ?? null,
    status: (guide.status as GuideView['status']) ?? 'none',
    species: guide.species ?? null,
    sections: SECTIONS.map((key) => ({ key, text: (guide[key] as string | null | undefined)?.trim() ?? '' })).filter((s) => s.text),
    sources: guide.sources ?? null,
  }
}

/** All gem types with their guide status (published guides are linked). */
export const getGuideIndex = unstable_cache(
  async (): Promise<GuideView[]> => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({ collection: 'gem-types', depth: 0, limit: 200, sort: 'order', overrideAccess: false, pagination: false })
    return (res.docs as GemType[]).map(toGuideView)
  },
  ['guide-index'],
  { tags: ['gem-types'], revalidate: 3600 },
)

export async function getGuide(slug: string): Promise<GuideView | null> {
  const all = await getGuideIndex()
  return all.find((g) => g.slug === slug) ?? null
}
