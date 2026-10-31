'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Icon } from '@/components/ui/Icon'
import { formatMoney } from '@/domain/money'
import { stoneHref } from '@/lib/links'
import type { StoneCardView } from '@/lib/views/stone'

import { GemArt } from './GemArt'

/** Share via the phone's share sheet, or copy the link. */
export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        const url = window.location.href
        try {
          if (navigator.share) await navigator.share({ title, url })
          else {
            await navigator.clipboard.writeText(url)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 2000)
          }
        } catch {
          // Share sheet dismissed
        }
      }}
      className="inline-flex h-11 items-center gap-2 text-[0.8125rem] text-mist hover:text-ivory"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v8h14v-8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span>
    </button>
  )
}

/** Mobile bottom bar (spec 4.9): appears once the main buy button scrolls away. */
export function MobileActionBar({ watchId, children }: { watchId: string; children: ReactNode }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const el = document.getElementById(watchId)
    if (!el) return
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), {
      threshold: 0,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [watchId])
  return (
    <div
      data-mobile-action-bar
      className={
        'fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-obsidian/92 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-500 ease-gem lg:hidden ' +
        (show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0')
      }
      aria-hidden={!show}
      inert={!show}
    >
      {children}
    </div>
  )
}

const RECENT_KEY = 'baltoro:recent'

/** Remembers this stone and shows the visitor's recently viewed stones (stored in their browser only). */
export function RecentlyViewed({ slug }: { slug: string }) {
  const [stones, setStones] = useState<StoneCardView[]>([])
  const done = useRef(false)

  useEffect(() => {
    if (done.current) return
    done.current = true
    let list: string[] = []
    try {
      list = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? '[]')
      if (!Array.isArray(list)) list = []
      const next = [slug, ...list.filter((s) => s !== slug)].slice(0, 9)
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    } catch {
      return
    }
    const others = list.filter((s) => s !== slug).slice(0, 8)
    if (!others.length) return
    fetch(`/next/stones?slugs=${encodeURIComponent(others.join(','))}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: StoneCardView[]) => setStones(data))
      .catch(() => {})
  }, [slug])

  if (!stones.length) return null
  return (
    <section aria-labelledby="recently-viewed" className="border-t border-hairline pt-12">
      <h2 id="recently-viewed" className="text-d3 text-ivory">
        Recently viewed
      </h2>
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
        {stones.map((s) => (
          <li key={s.id}>
            <Link href={stoneHref(s)} className="group block">
              <div className="aspect-square overflow-hidden bg-basalt">
                {s.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={s.image.url.replace('/upload/', '/upload/f_auto,q_auto,c_fill,w_300,h_300/')}
                    alt={s.image.alt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <GemArt form={s.form} shape={s.art.shape} color={s.art.color} seed={s.sku} label={s.title} className="h-full w-full" />
                )}
              </div>
              <p className="mt-2 text-[0.8125rem] leading-snug text-ivory group-hover:text-gold">{s.title}</p>
              <p className="data text-[0.75rem] text-mist">
                {s.status === 'sold' ? 'Sold' : s.price ? formatMoney(s.price.minor, s.price.currency) : 'On request'}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="sr-only">
        <Icon name="heart" /> Stored on this device only.
      </p>
    </section>
  )
}
