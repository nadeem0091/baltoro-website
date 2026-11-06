'use client'

import { useEffect } from 'react'

import { useLenis } from '@/components/motion/SmoothScroll'

const KEY = 'baltoro:listing-scroll'
let lastPop = 0
if (typeof window !== 'undefined') window.addEventListener('popstate', () => (lastPop = Date.now()))

/**
 * Coming back from a stone page puts the visitor where they were in the list (E6).
 * The position is saved when a stone is opened and restored only on Back, never on a
 * fresh visit. Kept in this tab only (sessionStorage).
 */
export function ListingScrollMemory() {
  const lenis = useLenis()

  useEffect(() => {
    const here = () => window.location.pathname + window.location.search
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="/gems/"]')
      if (!a || a.getAttribute('href')?.split('/').length !== 4) return // only stone pages: /gems/<gem>/<stone>
      try {
        window.sessionStorage.setItem(KEY, JSON.stringify({ href: here(), y: window.scrollY, at: Date.now() }))
      } catch {}
    }
    document.addEventListener('click', onClick, true)

    if (Date.now() - lastPop < 3000) {
      try {
        const saved = JSON.parse(window.sessionStorage.getItem(KEY) ?? 'null') as { href: string; y: number; at: number } | null
        if (saved && saved.href === here() && Date.now() - saved.at < 30 * 60_000) {
          // After the list has laid out ("Load more" pages are part of the address)
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              if (lenis) lenis.scrollTo(saved.y, { immediate: true })
              else window.scrollTo(0, saved.y)
            }),
          )
        }
      } catch {}
    }
    return () => document.removeEventListener('click', onClick, true)
  }, [lenis])

  return null
}
