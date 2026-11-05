'use client'

import { useState } from 'react'

import { youtubeEmbedUrl, youtubeThumb } from '@/domain/youtube'
import { cn } from '@/utilities/ui'

/**
 * A video that costs nothing until it is played: for YouTube, only its picture loads; the
 * player (privacy mode, no cookies before play) loads when the visitor presses play. An
 * uploaded video plays from Cloudinary with the browser's own controls.
 */
export function VideoPlayer({
  title,
  youtubeId,
  fileUrl,
  posterUrl,
  className,
}: {
  title: string
  youtubeId?: string | null
  fileUrl?: string | null
  posterUrl?: string | null
  className?: string
}) {
  const [playing, setPlaying] = useState(false)
  const frame = cn('facet-frame relative aspect-video w-full overflow-hidden [--facet-fill:var(--basalt)] [--facet:18px]', className)

  if (fileUrl) {
    return (
      <div className={frame}>
        <video src={fileUrl} poster={posterUrl ?? undefined} controls preload="none" playsInline className="absolute inset-0 h-full w-full bg-obsidian object-contain" aria-label={title} />
      </div>
    )
  }
  if (!youtubeId) return null

  return (
    <div className={frame}>
      {playing ? (
        <iframe
          src={youtubeEmbedUrl(youtubeId)}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element -- YouTube's own thumbnail; the optimizer cannot fetch it */}
          <img src={posterUrl ?? youtubeThumb(youtubeId)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-85 transition-opacity duration-500 group-hover:opacity-100" />
          <span aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.55))]" />
          <span className="facet absolute start-1/2 top-1/2 flex h-16 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-gold/95 text-obsidian transition-transform duration-500 ease-gem [--facet:12px] group-hover:scale-105">
            <svg aria-hidden viewBox="0 0 24 24" className="ms-1 size-8" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            <span className="sr-only">Play video: {title}</span>
          </span>
        </button>
      )}
    </div>
  )
}
