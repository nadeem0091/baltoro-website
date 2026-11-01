'use client'

import { useEffect, useRef, useState } from 'react'

import { Icon } from '@/components/ui/Icon'
import type { MediaItem } from '@/lib/views/stone-detail'
import { cn } from '@/utilities/ui'

import { GemArt } from './GemArt'
import type { GemArtShape } from './gem-art'
import type { StoneForm } from './gem-art-options'
import { Loupe } from './Loupe'
import { TrueSizeViewer } from './TrueSizeViewer'

type Props = {
  media: MediaItem[]
  title: string
  sku: string
  form: StoneForm
  art: { shape: GemArtShape | null; color: string }
  dimensions: { length: number; width: number } | null
}

const cld = (url: string, t: string) => (url.includes('res.cloudinary.com') ? url.replace('/upload/', `/upload/${t}/`) : url)

function StageVideo({ item }: { item: Extract<MediaItem, { kind: 'video' }> }) {
  const ref = useRef<HTMLVideoElement>(null)
  // Autoplays muted only while in view (spec 7.2); never with reduced motion
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()), {
      threshold: 0.4,
    })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <video
      ref={ref}
      className="h-full w-full object-cover"
      src={cld(item.url, 'q_auto,vc_auto')}
      poster={item.poster || undefined}
      muted
      loop
      playsInline
      controls
      preload="metadata"
      aria-label={item.alt}
    />
  )
}

/** Media stage (spec 7.2): photos with the loupe, video, true-size viewer. */
export function MediaStage({ media, title, sku, form, art, dimensions }: Props) {
  const [index, setIndex] = useState(0)
  const [view, setView] = useState<'media' | 'size'>('media')
  const [enlarged, setEnlarged] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const current = media[index]

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (enlarged && !d.open) d.showModal()
    if (!enlarged && d.open) d.close()
  }, [enlarged])

  const placeholder = (
    <GemArt form={form} shape={art.shape} color={art.color} seed={sku} label={`${title}, illustration`} className="h-full w-full" priority />
  )

  const main =
    view === 'size' && dimensions ? (
      <TrueSizeViewer
        lengthMm={dimensions.length}
        widthMm={dimensions.width}
        shape={art.shape}
        color={art.color}
        title={title}
      />
    ) : !current ? (
      <Loupe>{placeholder}</Loupe>
    ) : current.kind === 'video' ? (
      <StageVideo item={current} />
    ) : (
      <Loupe
        zoomContent={
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cld(current.url, 'f_auto,q_auto,c_limit,w_2400')} alt="" className="h-full w-full object-cover" />
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cld(current.url, 'f_auto,q_auto,c_limit,w_1400')}
          alt={current.alt}
          className="h-full w-full object-cover"
          fetchPriority={index === 0 ? 'high' : undefined}
        />
      </Loupe>
    )

  return (
    <div className="grid gap-4">
      <div
        className="facet-frame relative aspect-[4/5] overflow-hidden [--facet:22px] [--facet-fill:var(--basalt)] lg:aspect-square"
        style={{ ['--glow' as string]: art.color }}
      >
        <div className="spotlight absolute inset-px" />
        <div className="absolute inset-0">{main}</div>
        {view === 'media' ? (
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(0,0,0,0.35))]" />
        ) : null}
        {view === 'media' && current?.kind === 'image' ? (
          <button
            type="button"
            onClick={() => setEnlarged(true)}
            className="absolute end-3 bottom-3 inline-flex size-11 items-center justify-center bg-obsidian/70 text-ivory backdrop-blur hover:text-gold"
          >
            <Icon name="search" size={20} />
            <span className="sr-only">Enlarge photo</span>
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        {media.length > 1 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Photos and videos">
            {media.map((m, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-label={`${m.kind === 'video' ? (m.is360 ? '360° video' : 'Video') : 'Photo'} ${i + 1}`}
                  aria-pressed={view === 'media' && i === index}
                  onClick={() => {
                    setIndex(i)
                    setView('media')
                  }}
                  className={cn(
                    'relative block size-16 overflow-hidden border bg-basalt',
                    view === 'media' && i === index ? 'border-gold' : 'border-graphite hover:border-mist',
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.kind === 'video' ? m.poster : cld(m.url, 'f_auto,q_auto,c_fill,w_160,h_160')}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  {m.kind === 'video' ? (
                    <span className="label absolute inset-x-0 bottom-0 bg-obsidian/80 py-0.5 text-center text-[0.5625rem] text-ivory">
                      {m.is360 ? '360°' : 'Video'}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <span />
        )}
        {dimensions ? (
          <button
            type="button"
            aria-pressed={view === 'size'}
            onClick={() => setView(view === 'size' ? 'media' : 'size')}
            className={cn(
              'inline-flex h-11 items-center gap-2.5 border px-4 text-[0.75rem] font-medium tracking-[0.16em] uppercase transition-colors',
              view === 'size' ? 'border-gold text-gold' : 'border-graphite text-ivory hover:border-mist',
            )}
          >
            <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.25">
              <path d="M3 17h18M5 17v-3m4 3v-2m4 2v-3m4 3v-2m4 2v-3M7 10a5 4 0 1 0 10 0a5 4 0 1 0 -10 0" />
            </svg>
            {view === 'size' ? 'Back to photos' : 'True size'}
          </button>
        ) : null}
      </div>

      <dialog
        ref={dialog}
        onClose={() => setEnlarged(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-obsidian p-0 backdrop:bg-black/80"
        aria-label={`${title}, enlarged`}
      >
        <button
          type="button"
          onClick={() => setEnlarged(false)}
          className="fixed end-4 top-4 z-10 inline-flex size-11 items-center justify-center bg-obsidian/80 text-ivory"
        >
          <Icon name="close" />
          <span className="sr-only">Close</span>
        </button>
        {enlarged && current?.kind === 'image' ? (
          <div className="grid h-full place-items-center overflow-auto [touch-action:pinch-zoom_pan-x_pan-y]" data-lenis-prevent>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cld(current.url, 'f_auto,q_auto,c_limit,w_2400')}
              alt={current.alt}
              className="max-h-none w-full max-w-[1400px] object-contain"
            />
          </div>
        ) : null}
      </dialog>
    </div>
  )
}
