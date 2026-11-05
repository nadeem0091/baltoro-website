import type { Block } from 'payload'

import { youtubeId } from '@/domain/youtube'

/** A video inside a Journal story: one of the site's videos, or a YouTube link. */
export const VideoBlock: Block = {
  slug: 'videoBlock',
  interfaceName: 'VideoBlock',
  labels: { singular: 'Video', plural: 'Videos' },
  fields: [
    { name: 'video', type: 'relationship', relationTo: 'videos', label: 'One of your videos' },
    {
      name: 'youtubeUrl',
      type: 'text',
      label: 'Or a YouTube link',
      validate: (v: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
        if (!v && !siblingData?.video) return 'Choose a video, or paste a YouTube link.'
        if (v && !youtubeId(String(v))) return 'This does not look like a YouTube video link.'
        return true
      },
    },
    { name: 'caption', type: 'text' },
  ],
}
