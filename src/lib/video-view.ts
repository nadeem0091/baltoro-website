import { youtubeId } from '@/domain/youtube'
import type { GemType, Media, Origin, Video } from '@/payload-types'

/** What a visitor may see of a video. Drafts never reach this mapper (read as a visitor). */
export type VideoView = {
  slug: string
  title: string
  summary: string | null
  kind: string
  publishedAt: string | null
  updatedAt: string
  youtubeId: string | null
  fileUrl: string | null
  posterUrl: string | null
  gems: { name: string; href: string }[]
  origin: string | null
}

const media = (m: unknown) => (m && typeof m === 'object' ? (m as Media) : null)

export const toVideoView = (v: Video): VideoView => ({
  slug: v.slug ?? '',
  title: v.title,
  summary: v.summary ?? null,
  kind: v.kind ?? 'other',
  publishedAt: v.publishedAt ?? null,
  updatedAt: v.updatedAt,
  youtubeId: youtubeId(v.youtubeUrl),
  fileUrl: v.youtubeUrl ? null : (media(v.file)?.url ?? null),
  posterUrl: media(v.poster)?.url ?? null,
  gems: (v.gems ?? [])
    .map((g) => (typeof g === 'object' ? (g as GemType) : null))
    .filter((g): g is GemType => !!g?.slug && g.status !== 'pending')
    .map((g) => ({ name: g.name, href: `/gems/${g.slug}` })),
  origin: v.origin && typeof v.origin === 'object' ? (v.origin as Origin).name : null,
})

export const VIDEO_KINDS: Record<string, string> = { mining: 'At the mine', stone: 'A stone up close', cutting: 'Cutting and polishing', other: 'Video' }
