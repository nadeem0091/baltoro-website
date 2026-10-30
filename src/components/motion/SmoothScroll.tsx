'use client'

import Lenis from 'lenis'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const LenisContext = createContext<Lenis | null>(null)

/** The page's Lenis instance, or null (reduced motion, or not yet started). */
export const useLenis = () => useContext(LenisContext)

/**
 * Lenis smooth scroll for the public site only (spec 4.6).
 * Off when the visitor prefers reduced motion. Native touch scrolling is kept.
 * Scroll scenes (GSAP ScrollTrigger, Phase 3) subscribe via useLenis().
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) return
    const instance = new Lenis({ autoRaf: true, lerp: 0.11, anchors: true })
    const frame = requestAnimationFrame(() => setLenis(instance))
    return () => {
      cancelAnimationFrame(frame)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
