import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { Media, Post } from '@/payload-types'

export type JournalCard = { slug: string; title: string; description: string | null; publishedAt: string | null; image: { url: string; alt: string } | null }

const toCard = (p: Post): JournalCard => {
  const img = p.heroImage && typeof p.heroImage === 'object' ? (p.heroImage as Media) : null
  return {
    slug: p.slug ?? '',
    title: p.title,
    description: p.meta?.description ?? null,
    publishedAt: p.publishedAt ?? null,
    image: img?.url ? { url: img.url, alt: img.alt || p.title } : null,
  }
}

/** Published Journal stories, newest first. Read as a visitor: drafts never appear. */
export const getJournal = unstable_cache(
  async (limit = 24): Promise<JournalCard[]> => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      depth: 1,
      limit,
      sort: '-publishedAt',
      select: { title: true, slug: true, meta: true, publishedAt: true, heroImage: true },
      populate: { media: { url: true, alt: true } },
    })
    return (res.docs as Post[]).map(toCard)
  },
  ['journal'],
  { tags: ['posts-sitemap'], revalidate: 3600 },
)

/** One story. With draft mode on (the admin's preview button), staff see unpublished drafts. */
export async function getStory(slug: string, draft: boolean) {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'posts',
    draft,
    overrideAccess: draft,
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
  })
  return (res.docs[0] as Post | undefined) ?? null
}
