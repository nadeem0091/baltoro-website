/* eslint-disable @next/next/no-img-element -- YouTube thumbnails come from i.ytimg.com; the optimizer cannot fetch them */
import Link from 'next/link'

import { Monogram } from '@/components/brand/Monogram'
import { youtubeThumb } from '@/domain/youtube'
import { VIDEO_KINDS, type VideoView } from '@/lib/video-view'

export const videoDate = (s: string | null) =>
  s ? new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : null

/** A video in a list. The picture is the cover the owner chose, else YouTube's own. */
export function VideoCard({ video, tone = 'dark', eager = false }: { video: VideoView; tone?: 'dark' | 'ivory'; eager?: boolean }) {
  const thumb = video.posterUrl ?? (video.youtubeId ? youtubeThumb(video.youtubeId) : null)
  const date = videoDate(video.publishedAt)
  const ink = tone === 'dark' ? 'text-ivory group-hover:text-gold' : 'text-[var(--ink)] group-hover:text-[var(--gold-deep)]'
  const soft = tone === 'dark' ? 'text-mist' : 'text-[var(--ink-soft)]'
  return (
    <Link href={`/videos/${video.slug}`} className="group grid gap-4">
      <div className="facet relative aspect-video overflow-hidden bg-basalt [--facet:14px]">
        {thumb ? (
          <img src={thumb} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-gem group-hover:scale-[1.03]" />
        ) : (
          <Monogram className="absolute start-1/2 top-1/2 h-16 w-auto -translate-x-1/2 -translate-y-1/2 opacity-60" />
        )}
        <span aria-hidden className="absolute start-4 bottom-4 flex h-10 w-14 items-center justify-center bg-obsidian/80 text-gold transition-colors duration-500 group-hover:bg-gold group-hover:text-obsidian">
          <svg viewBox="0 0 24 24" className="ms-0.5 size-5" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </div>
      <p className={`label ${soft}`}>
        {VIDEO_KINDS[video.kind] ?? VIDEO_KINDS.other}
        {date ? <span className="data ms-3 tracking-normal normal-case">{date}</span> : null}
      </p>
      <h2 className={`font-display text-[1.75rem] leading-tight font-light transition-colors ${ink}`}>{video.title}</h2>
      {video.summary ? <p className={`line-clamp-3 text-[0.9375rem] ${soft}`}>{video.summary}</p> : null}
    </Link>
  )
}
