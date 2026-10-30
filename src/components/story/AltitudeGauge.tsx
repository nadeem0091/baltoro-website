'use client'

import { useEffect, useRef, useState } from 'react'

import { useLenis } from '@/components/motion/SmoothScroll'

/**
 * Altitude gauge (spec 4.5 #4): scroll progress through the story shown as a
 * climb from the valley floor to K2. Only K2's height is stated; chapters
 * show names, not invented elevations.
 */
export function AltitudeGauge({ chapters, containerId }: { chapters: string[]; containerId: string }) {
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(0)
  const [inView, setInView] = useState(false)
  const lenis = useLenis()
  const cleanup = useRef<(() => void) | null>(null)

  useEffect(() => {
    let cancelled = false
    const container = document.getElementById(containerId)
    if (!container) return

    ;(async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('gsap/SplitText'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger, SplitText)
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const triggers: { kill: () => void }[] = []
      triggers.push(
        ScrollTrigger.create({
          trigger: container,
          start: 'top 60%',
          end: 'bottom 60%',
          onUpdate: (self) => setProgress(self.progress),
          onToggle: (self) => setInView(self.isActive),
        }),
      )
      container.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el, i) => {
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (self) => self.isActive && setActive(i),
          }),
        )
      })

      let ctx: { revert: () => void } | null = null
      if (!reduced) {
        ctx = gsap.context(() => {
          container.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
            const split = SplitText.create(el, { type: 'lines', mask: 'lines' })
            gsap.from(split.lines, {
              yPercent: 105,
              duration: 0.9,
              ease: 'expo.out',
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: 'top 82%', once: true },
            })
          })
          container.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
            gsap.fromTo(
              el,
              { scale: 1.06, opacity: 0.4 },
              { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: true } },
            )
          })
        }, container)
      }

      const onLenis = () => ScrollTrigger.update()
      lenis?.on('scroll', onLenis)
      cleanup.current = () => {
        lenis?.off('scroll', onLenis)
        triggers.forEach((t) => t.kill())
        ctx?.revert()
      }
    })()

    return () => {
      cancelled = true
      cleanup.current?.()
    }
  }, [containerId, lenis])

  const pct = Math.round(progress * 1000) / 10

  return (
    <>
      {/* Desktop: vertical gauge at the edge of the page */}
      <div
        aria-hidden
        className={'pointer-events-none fixed top-1/2 left-[max(1rem,calc((100vw-90rem)/2+1rem))] z-20 hidden h-[52vh] -translate-y-1/2 transition-opacity duration-700 ease-gem lg:block ' + (inView ? 'opacity-100' : 'opacity-0')}
      >
        <div className="relative h-full w-px bg-hairline">
          {Array.from({ length: 21 }, (_, i) => (
            <span
              key={i}
              className="absolute left-0 h-px bg-mist/40"
              style={{ bottom: `${i * 5}%`, width: i % 5 === 0 ? 12 : 6 }}
            />
          ))}
          <span className="absolute left-0 w-px bg-gold transition-[height] duration-300" style={{ bottom: 0, height: `${pct}%` }} />
          <span
            className="absolute left-0 flex -translate-x-[5px] translate-y-1/2 items-center transition-[bottom] duration-300 ease-gem"
            title={chapters[active]}
            style={{ bottom: `${pct}%` }}
          >
            <span className="block size-2.5 rotate-45 bg-gold shadow-[0_0_14px_4px_rgba(198,161,91,0.35)]" />
          </span>
          <span className="label absolute -bottom-7 left-0 text-[0.5625rem] whitespace-nowrap text-mist">Valley floor</span>
          <span className="label absolute -top-7 left-0 text-[0.5625rem] whitespace-nowrap text-mist">
            K2 <span className="data tracking-normal normal-case">8,611 m</span>
          </span>
        </div>
      </div>
      {/* Phones: a hairline of progress under the header */}
      <div aria-hidden className={'fixed inset-x-0 top-[var(--bar-h)] z-30 h-px bg-hairline transition-opacity duration-700 lg:hidden ' + (inView ? 'opacity-100' : 'opacity-0')}>
        <div className="h-full bg-gold transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </>
  )
}
