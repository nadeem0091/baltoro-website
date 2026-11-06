'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { Icon } from '@/components/ui/Icon'
import type { MenuGemKind } from '@/lib/queries'
import { cn } from '@/utilities/ui'

const KEY = 'baltoro:recent-searches'

export function readRecent(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 6) : []
  } catch {
    return []
  }
}

export function rememberSearch(q: string) {
  const clean = q.trim().slice(0, 80)
  if (clean.length < 2) return
  try {
    window.localStorage.setItem(KEY, JSON.stringify([clean, ...readRecent().filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6)))
  } catch {}
}

/**
 * Search on phones (Update 02+03 E3): an icon next to the bag opens a full-screen search with
 * a real submit button, recent searches (kept only on this device) and popular gems.
 */
export function MobileSearch({ gems, label, className }: { gems: MenuGemKind[]; label: string; className?: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [recent, setRecent] = useState<string[]>([])
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()

  const show = () => {
    setRecent(readRecent())
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const opener = button.current
    input.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      opener?.focus()
    }
  }, [open])

  const popular = [...gems].sort((a, b) => b.count - a.count).slice(0, 8)

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={show}
        aria-expanded={open}
        aria-controls={id}
        className={cn('inline-flex size-11 items-center justify-center text-ivory/85 transition-colors duration-300 hover:text-gold', className)}
      >
        <Icon name="search" />
        <span className="sr-only">{label}</span>
      </button>
      {/* On the page itself: the header's blur would otherwise trap a fixed panel inside it */}
      {open && typeof document !== 'undefined' ? createPortal(
        <div id={id} role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-50 overflow-y-auto bg-obsidian" data-lenis-prevent>
          <div className="container-x grid gap-10 pt-5 pb-16">
            <div className="flex justify-end">
              <button type="button" onClick={() => setOpen(false)} className="inline-flex size-11 items-center justify-center text-ivory hover:text-gold">
                <Icon name="close" />
                <span className="sr-only">Close search</span>
              </button>
            </div>
            <form
              role="search"
              action="/search"
              onSubmit={(e) => {
                // Go first, then close: removing the form during submit would cancel it
                e.preventDefault()
                const q = String(new FormData(e.currentTarget).get('q') ?? '').trim()
                rememberSearch(q)
                router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
                setOpen(false)
              }}
              className="grid gap-4"
            >
              <label htmlFor={`${id}-q`} className="label text-mist">
                Search stones, gems, colors and places
              </label>
              <input
                ref={input}
                id={`${id}-q`}
                name="q"
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                placeholder="Unheated pink, Hunza, 3 ct…"
                className="h-14 w-full border-b border-gold/50 bg-transparent font-display text-[1.75rem] font-light text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none"
              />
              <button type="submit" className="facet h-12 bg-gold text-[0.8125rem] font-medium tracking-[0.18em] text-obsidian uppercase [--facet:10px]">
                Search
              </button>
            </form>

            {recent.length ? (
              <section aria-labelledby={`${id}-recent`}>
                <h2 id={`${id}-recent`} className="label text-mist">
                  Recent searches
                </h2>
                <ul className="mt-4 grid gap-1">
                  {recent.map((q) => (
                    <li key={q}>
                      <Link href={`/search?q=${encodeURIComponent(q)}`} onClick={() => setOpen(false)} className="block py-2 text-[1.0625rem] text-ivory hover:text-gold">
                        {q}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {popular.length ? (
              <section aria-labelledby={`${id}-popular`}>
                <h2 id={`${id}-popular`} className="label text-mist">
                  Popular gems
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {popular.map((g) => (
                    <li key={g.slug}>
                      <Link
                        href={`/gems/${g.slug}`}
                        onClick={() => setOpen(false)}
                        className="inline-flex h-11 items-center gap-2.5 border border-graphite px-4 text-[0.9375rem] text-ivory hover:border-gold"
                      >
                        <span aria-hidden className="size-2 rotate-45" style={{ background: g.color }} />
                        {g.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  )
}
