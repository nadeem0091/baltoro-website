import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { revalidateTag } from 'next/cache'

import { staffOnly, staffOrPublished } from '@/access'
import { youtubeId } from '@/domain/youtube'

const revalidateVideos: CollectionAfterChangeHook = ({ doc, context }) => {
  if (!context.disableRevalidate) {
    try {
      revalidateTag('videos', 'max')
    } catch {
      // Outside a Next.js request (scripts): nothing cached to refresh
    }
  }
  return doc
}

/**
 * Mining and stone videos (owner's request, 6 Nov 2026): a YouTube link or a video uploaded
 * to Cloudinary, shown at /videos and inside Journal stories. Drafts stay private.
 */
export const Videos: CollectionConfig = {
  slug: 'videos',
  labels: { singular: 'Video', plural: 'Videos' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'publishedAt', '_status'],
    description: 'Mining and stone videos. Paste a YouTube link, or upload your own video.',
  },
  versions: { drafts: true },
  access: { read: staffOrPublished, create: staffOnly, update: staffOnly, delete: staffOnly },
  defaultSort: '-publishedAt',
  hooks: { afterChange: [revalidateVideos], afterDelete: [revalidateVideos as never] },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    slugField({ fieldToUse: 'title' }),
    {
      name: 'youtubeUrl',
      type: 'text',
      label: 'YouTube link',
      admin: { description: 'For example https://www.youtube.com/watch?v=… or a YouTube Shorts link. Leave empty to upload a video below.' },
      validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
        if (!v && !siblingData?.file) return 'Paste a YouTube link, or upload a video.'
        if (v && !youtubeId(String(v))) return 'This does not look like a YouTube video link.'
        return true
      },
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'media',
      label: 'Or upload a video',
      filterOptions: { mimeType: { contains: 'video' } },
      admin: { description: 'MP4 or MOV. Used when there is no YouTube link.' },
    },
    { name: 'poster', type: 'upload', relationTo: 'media', label: 'Cover picture (optional)', filterOptions: { mimeType: { contains: 'image' } } },
    { name: 'summary', type: 'textarea', maxLength: 600, admin: { description: 'A few sentences: what the video shows, where and when.' } },
    {
      type: 'row',
      fields: [
        { name: 'gems', type: 'relationship', relationTo: 'gem-types', hasMany: true, label: 'Gems shown' },
        { name: 'origin', type: 'relationship', relationTo: 'origins', label: 'Mine area' },
      ],
    },
    {
      name: 'kind',
      type: 'select',
      defaultValue: 'mining',
      options: [
        { label: 'At the mine', value: 'mining' },
        { label: 'A stone up close', value: 'stone' },
        { label: 'Cutting and polishing', value: 'cutting' },
        { label: 'Other', value: 'other' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } } },
  ],
}
