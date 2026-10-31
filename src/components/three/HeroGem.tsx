'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/utilities/ui'

const SPECIES_NAMES = ['Aquamarine', 'Ruby', 'Emerald', 'Sapphire'] as const

const LivingGemScene = dynamic(() => import('./LivingGemScene'), { ssr: false })

type NavigatorExtras = Navigator & {
  connection?: { saveData?: boolean }
  deviceMemory?: number
}

// Software WebGL (no graphics card): the glass material would run on the CPU for seconds
const SOFTWARE_GPU = /swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen/i

/** Only real 3D-capable devices get the scene (spec 4.5 #1, Update 02+03 A1). */
function canRun3D() {
  const n = navigator as NavigatorExtras
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (n.connection?.saveData) return false
  if ((n.deviceMemory ?? 8) < 4 || (n.hardwareConcurrency ?? 8) < 4) return false
  try {
    // failIfMajorPerformanceCaveat: the browser refuses when it would draw in software
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !SOFTWARE_GPU.test(renderer)
  } catch {
    return false
  }
}

/** `?gem3d=force` skips the device checks: only for scripts/capture-hero-poster.mjs. */
function forced() {
  return new URLSearchParams(window.location.search).get('gem3d') === 'force'
}

/** Phones and tablets get a lighter material. */
function isLightDevice() {
  return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768
}

/**
 * The Living Gem. The poster (server-rendered drawing) is always there, so
 * the headline stays the LCP and nothing depends on WebGL. On capable
 * devices the 3D scene loads after first paint and fades in over it.
 */
export function HeroGem({ poster }: { poster: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [lite, setLite] = useState(false)
  const [ready, setReady] = useState(false)
  const [posterGone, setPosterGone] = useState(false)
  const [visible, setVisible] = useState(true)
  const [species, setSpecies] = useState(0)

  // The poster is a still of this same scene: keep it fully visible under the canvas while
  // the canvas fades in, then remove it, so the gem never dims or jumps
  useEffect(() => {
    if (!ready) return
    const t = window.setTimeout(() => setPosterGone(true), 1300)
    return () => window.clearTimeout(t)
  }, [ready])

  // The still picture is the same gem, so the 3D wakes only when the visitor first moves,
  // touches, scrolls or types, and then when the browser is idle: loading the 3D library is
  // seconds of work on a phone and never competes with the page load (Update 02+03 A1)
  useEffect(() => {
    let id = 0
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300))
    const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const
    const wake = () => {
      events.forEach((e) => window.removeEventListener(e, wake))
      if (!forced() && !canRun3D()) return
      setLite(isLightDevice())
      id = ric(() => setEnabled(true), { timeout: 2000 }) as number
    }
    if (forced()) wake()
    else events.forEach((e) => window.addEventListener(e, wake, { passive: true, once: true }))
    return () => {
      events.forEach((e) => window.removeEventListener(e, wake))
      if (id) (window.cancelIdleCallback ?? window.clearTimeout)(id)
    }
  }, [])

  // Pause rendering when the hero is off screen; change species as the visitor scrolls
  useEffect(() => {
    const el = wrap.current
    if (!el || !enabled) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 })
    io.observe(el)
    const onScroll = () => {
      const progress = Math.min(0.999, Math.max(0, window.scrollY / (window.innerHeight * 0.9)))
      setSpecies(Math.floor(progress * SPECIES_NAMES.length))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [enabled])

  return (
    <div ref={wrap} className="relative aspect-[4/5] w-full">
      <div className={cn('absolute inset-0', posterGone && 'invisible')}>
        {poster}
      </div>
      {enabled ? (
        <button
          type="button"
          onClick={() => setSpecies((s) => (s + 1) % SPECIES_NAMES.length)}
          className={cn(
            'pointer-events-auto absolute inset-0 cursor-pointer opacity-0 transition-opacity duration-[1200ms] ease-gem focus-visible:outline-offset-[-6px]',
            ready && 'opacity-100',
          )}
          aria-label={`Show the next gem. Now showing ${SPECIES_NAMES[species]}.`}
        >
          <LivingGemScene
            species={species}
            active={visible}
            lite={lite}
            onReady={() => setReady(true)}
            // Too slow on this device: drop the 3D for this visit and keep the still picture
            onSlow={() => (forced() ? setReady(true) : setEnabled(false))}
          />
        </button>
      ) : null}
      {ready && enabled ? (
        <p aria-live="polite" className="label pointer-events-none absolute inset-x-0 bottom-2 text-center text-mist">
          {SPECIES_NAMES[species]}
        </p>
      ) : null}
    </div>
  )
}
