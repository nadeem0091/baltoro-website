import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { User, Video } from '@/payload-types'

import { cleanupTestAccounts } from './cleanup'

/**
 * Videos (owner request, 6 Nov 2026): drafts stay private, only staff post, links must be
 * YouTube. Deletes only the records it creates (slugs starting test-video-, user test-videos-).
 */

const context = { disableRevalidate: true }
const YT = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
let payload: Payload
let buyer: User

const removeTestVideos = () =>
  payload.delete({ collection: 'videos', where: { slug: { like: 'test-video-' } }, overrideAccess: true, context }).catch(() => null)

const make = (slug: string, status: 'draft' | 'published', youtubeUrl = YT) =>
  payload.create({
    collection: 'videos',
    overrideAccess: true,
    context,
    draft: status === 'draft',
    data: { title: `Test video ${slug}`, slug, youtubeUrl, _status: status, generateSlug: false } as never,
  }) as Promise<Video>

beforeAll(async () => {
  payload = await getPayload({ config })
  await cleanupTestAccounts(payload, 'test-videos-')
  await removeTestVideos()
  buyer = (await payload.create({
    collection: 'users',
    overrideAccess: true,
    disableVerificationEmail: true,
    data: { email: 'test-videos-buyer@baltoro.test', password: 'test-password-12345', name: 'Test Videos', roles: ['buyer'], accountStatus: 'active', _verified: true, isSample: true },
  })) as User
})

afterAll(async () => {
  await removeTestVideos()
  await cleanupTestAccounts(payload, 'test-videos-')
})

describe('videos', () => {
  it('shows published videos to visitors and hides drafts', async () => {
    await make('test-video-live', 'published')
    await make('test-video-draft', 'draft')
    const seen = await payload.find({ collection: 'videos', overrideAccess: false, where: { slug: { like: 'test-video-' } }, depth: 0 })
    expect(seen.docs.map((d) => d.slug)).toEqual(['test-video-live'])
  })

  it('refuses a link that is not a YouTube video', async () => {
    await expect(make('test-video-bad', 'published', 'https://example.com/watch?v=dQw4w9WgXcQ')).rejects.toThrow(/youtube/i)
  })

  it('lets only staff post a video', async () => {
    await expect(
      payload.create({
        collection: 'videos',
        user: { ...buyer, collection: 'users' as const },
        overrideAccess: false,
        context,
        data: { title: 'Test video by buyer', slug: 'test-video-buyer', youtubeUrl: YT, _status: 'published' } as never,
      }),
    ).rejects.toThrow()
  })
})
