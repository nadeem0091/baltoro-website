import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { toVideoView } from '@/lib/video-view'
import type { Video } from '@/payload-types'

export type { VideoView } from '@/lib/video-view'

const fetchVideos = async (where?: Record<string, unknown>, limit = 60) => {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'videos',
    overrideAccess: false,
    depth: 1,
    limit,
    sort: '-publishedAt',
    where: where as never,
    populate: { media: { url: true, alt: true }, 'gem-types': { name: true, slug: true, status: true }, origins: { name: true } },
  })
  return (res.docs as Video[]).map(toVideoView)
}

/** Published videos, newest first. */
export const getVideos = unstable_cache(async (limit = 60) => fetchVideos(undefined, limit), ['videos'], {
  tags: ['videos'],
  revalidate: 3600,
})

export const getVideo = unstable_cache(
  async (slug: string) => (await fetchVideos({ slug: { equals: slug } }, 1))[0] ?? null,
  ['video'],
  { tags: ['videos'], revalidate: 3600 },
)

/**
 * Whether the Journal has anything to show. The menu shows "Journal" and the footer shows
 * "Journal" and "Videos" only then: no link to an empty page (A6).
 */
export const getJournalPresence = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const [posts, videos] = await Promise.all([
      payload.count({ collection: 'posts', overrideAccess: false }),
      payload.count({ collection: 'videos', overrideAccess: false }),
    ])
    return { stories: posts.totalDocs, videos: videos.totalDocs }
  },
  ['journal-presence'],
  { tags: ['posts-sitemap', 'videos'], revalidate: 3600 },
)
