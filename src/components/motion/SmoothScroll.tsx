'use client'

import type Lenis from 'lenis'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const LenisContext = createContext<Lenis | null>(null)

/** The page's Lenis instance, or null (reduced motion, touch device, or not yet started). */
export const useLenis = () => useContext(LenisContext)

/**
 * Lenis smooth scroll for the public site only (spec 4.6).
 * Off when the visitor prefers reduced motion. Lenis leaves touch scrolling native, so
 * phones and tablets don't download it at all (Update 02+03 A1); it loads after first paint.
 * Scroll scenes (GSAP ScrollTrigger, Phase 3) subscribe via useLenis().
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let instance: Lenis | null = null
    let cancelled = false
    import('lenis').then(({ default: LenisClass }) => {
      if (cancelled) return
      instance = new LenisClass({ autoRaf: true, lerp: 0.11, anchors: true })
      setLenis(instance)
    })
    return () => {
      cancelled = true
      instance?.destroy()
      setLenis(null)
    }
  }, [])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
