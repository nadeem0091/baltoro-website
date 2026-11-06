'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { GbTerrain } from '@/components/brand/GbTerrain'
import { cluster, GB_BOUNDS, project } from '@/domain/geo'
import { gemHref, originHref } from '@/lib/links'
import type { MapPoint } from '@/lib/origin-view'
import { cn } from '@/utilities/ui'

import frame from './world-frame.json'

type View = { x: number; y: number; w: number }
type Layer = 'available' | 'known'

const W = frame.width
const H = frame.height
const MIN_W = W / 40
const EASE = (t: number) => 1 - Math.pow(1 - t, 4)

// The box the hand-drawn Gilgit-Baltistan terrain stands for, on the world drawing
const GB_BOX = (() => {
  const a = project(frame, GB_BOUNDS.west, GB_BOUNDS.north)
  const b = project(frame, GB_BOUNDS.east, GB_BOUNDS.south)
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) }
})()

/**
 * The world origins explorer (Update 02+03 D). The drawing is a static SVG (public/maps/world.svg,
 * Natural Earth land, no borders), referenced with <use> so zooming only changes the viewBox and
 * lines stay hairline-thin. Markers are real links; close ones cluster when zoomed out.
 * Drag or pinch to move and zoom, buttons and keys (+ − 0 and arrows) do the same.
 */
export function WorldMap({ points, gbHref, className }: { points: MapPoint[]; gbHref?: string; className?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const aspect = size ? size.h / size.w : H / W
  const maxW = Math.min(W, H / aspect)

  const available = points.filter((p) => p.count > 0)
  const [layer, setLayer] = useState<Layer>(available.length ? 'available' : 'known')
  const [mode, setMode] = useState<'map' | 'list'>('map')
  const shown = layer === 'available' ? available : points

  const clamp = useCallback(
    (v: View): View => {
      const w = Math.min(Math.max(v.w, MIN_W), maxW)
      const h = w * aspect
      const x = w >= W ? (W - w) / 2 : Math.min(Math.max(v.x, 0), W - w)
      const y = h >= H ? (H - h) / 2 : Math.min(Math.max(v.y, 0), H - h)
      return { x, y, w }
    },
    [aspect, maxW],
  )

  // Start on the whole world (or as much of it as a tall phone screen shows, centered on the stones)
  const home = useCallback((): View => {
    const cx = points.length ? points.reduce((s, p) => s + p.x, 0) / points.length : W / 2
    return clamp({ x: cx - maxW / 2, y: 0, w: maxW })
  }, [clamp, maxW, points])

  const [view, setView] = useState<View>({ x: 0, y: 0, w: W })
  const viewRef = useRef(view)
  useEffect(() => {
    viewRef.current = view
  }, [view])
  const anim = useRef<number | null>(null)
  const reduced = useRef(false)

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = stage.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // On first measure (and when the screen turns), fit the starting view
  const fitted = useRef<number | null>(null)
  useEffect(() => {
    if (!size) return
    if (fitted.current === null || Math.abs(fitted.current - aspect) > 0.02) {
      fitted.current = aspect
      setView(home())
    }
  }, [size, aspect, home])

  const animateTo = useCallback(
    (target: View) => {
      const to = clamp(target)
      if (anim.current) cancelAnimationFrame(anim.current)
      if (reduced.current) return setView(to)
      const from = viewRef.current
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min((now - start) / 650, 1)
        const k = EASE(t)
        setView({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, w: from.w + (to.w - from.w) * k })
        anim.current = t < 1 ? requestAnimationFrame(step) : null
      }
      anim.current = requestAnimationFrame(step)
    },
    [clamp],
  )

  /** Zoom by `factor` (below 1 zooms in) around a point given as 0–1 of the stage. */
  const zoomAt = useCallback(
    (factor: number, fx = 0.5, fy = 0.5, animate = true) => {
      const v = viewRef.current
      const w = Math.min(Math.max(v.w * factor, MIN_W), maxW)
      const px = v.x + fx * v.w
      const py = v.y + fy * v.w * aspect
      const next = { x: px - fx * w, y: py - fy * w * aspect, w }
      if (animate) animateTo(next)
      else setView(clamp(next))
    },
    [animateTo, aspect, clamp, maxW],
  )

  const fitPoints = useCallback(
    (pts: { x: number; y: number }[]) => {
      if (!pts.length) return
      const xs = pts.map((p) => p.x)
      const ys = pts.map((p) => p.y)
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2
      const w = Math.max((Math.max(...xs) - Math.min(...xs)) * 1.8, ((Math.max(...ys) - Math.min(...ys)) * 1.8) / aspect, MIN_W)
      animateTo({ x: cx - w / 2, y: cy - (w * aspect) / 2, w })
    },
    [animateTo, aspect],
  )

  // ── Drag, pinch and Ctrl + wheel ──
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const drag = useRef<{ moved: boolean; pinch?: number }>({ moved: false })
  const suppressClick = useRef(false)

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    drag.current = { moved: false }
    if (anim.current) cancelAnimationFrame(anim.current)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev || !size) return
    const el = stage.current!
    const pts = [...pointers.current.values()]
    if (pts.length === 2) {
      const other = [...pointers.current.entries()].find(([id]) => id !== e.pointerId)![1]
      const dist = Math.hypot(e.clientX - other.x, e.clientY - other.y)
      const last = drag.current.pinch ?? Math.hypot(prev.x - other.x, prev.y - other.y)
      const r = el.getBoundingClientRect()
      zoomAt(last / dist, ((e.clientX + other.x) / 2 - r.left) / r.width, ((e.clientY + other.y) / 2 - r.top) / r.height, false)
      drag.current = { moved: true, pinch: dist }
    } else {
      const dx = e.clientX - prev.x
      const dy = e.clientY - prev.y
      if (!drag.current.moved && Math.hypot(dx, dy) < 4) return
      if (!drag.current.moved) el.setPointerCapture(e.pointerId)
      drag.current.moved = true
      const k = viewRef.current.w / size.w
      setView((v) => clamp({ x: v.x - dx * k, y: v.y - dy * k, w: v.w }))
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (drag.current.moved) suppressClick.current = true
    if (pointers.current.size < 2) drag.current.pinch = undefined
  }

  const [hint, setHint] = useState(false)
  useEffect(() => {
    const el = stage.current
    if (!el) return
    let timer: ReturnType<typeof setTimeout>
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) {
        setHint(true)
        clearTimeout(timer)
        timer = setTimeout(() => setHint(false), 1400)
        return
      }
      e.preventDefault()
      const r = el.getBoundingClientRect()
      zoomAt(Math.exp(e.deltaY * 0.002), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, false)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      clearTimeout(timer)
    }
  }, [zoomAt])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return
    const step = viewRef.current.w * 0.15
    const v = viewRef.current
    const keys: Record<string, () => void> = {
      '+': () => zoomAt(0.6),
      '=': () => zoomAt(0.6),
      '-': () => zoomAt(1 / 0.6),
      '0': () => animateTo(home()),
      ArrowLeft: () => animateTo({ ...v, x: v.x - step }),
      ArrowRight: () => animateTo({ ...v, x: v.x + step }),
      ArrowUp: () => animateTo({ ...v, y: v.y - step }),
      ArrowDown: () => animateTo({ ...v, y: v.y + step }),
    }
    if (keys[e.key]) {
      e.preventDefault()
      keys[e.key]()
    }
  }

  // ── Markers, clustered on screen ──
  const [open, setOpen] = useState<string | null>(null)
  const [openCluster, setOpenCluster] = useState<{ slugs: string[]; x: number; y: number } | null>(null)
  const sw = size?.w ?? 1000
  const vh = view.w * aspect
  const groups = useMemo(() => {
    const k = sw / view.w
    const pos = shown.map((p) => ({ id: p.slug, x: (p.x - view.x) * k, y: (p.y - view.y) * k, weight: p.count + 1 }))
    return cluster(pos, 30).map((c) => ({ ...c, members: c.ids.map((id) => shown.find((p) => p.slug === id)!) }))
  }, [shown, view, sw])
  const labels = view.w <= W / 2.2
  const sh = sw * aspect
  const inside = (x: number, y: number) => x >= -20 && y >= -20 && x <= sw + 20 && y <= sh + 20

  useEffect(() => {
    if (!open && !openCluster) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(null)
      setOpenCluster(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, openCluster])
  const openPoint = shown.find((p) => p.slug === open) ?? null
  const openPos = openPoint ? { x: ((openPoint.x - view.x) / view.w) * sw, y: ((openPoint.y - view.y) / view.w) * sw } : null

  const countries = useMemo(() => {
    const m = new Map<string, MapPoint[]>()
    for (const p of shown) {
      const c = p.country ?? p.name
      m.set(c, [...(m.get(c) ?? []), p])
    }
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length)
  }, [shown])

  const zoomedOut = view.w >= maxW - 0.5
  const total = shown.reduce((s, p) => s + p.count, 0)

  return (
    <div className={cn('grid gap-4', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="What to show" className="flex">
          {(
            [
              ['available', `Available now`, available.length],
              ['known', 'All known places', points.length],
            ] as const
          ).map(([key, label, n]) => (
            <button
              key={key}
              type="button"
              aria-pressed={layer === key}
              onClick={() => {
                setLayer(key)
                setOpen(null)
                setOpenCluster(null)
              }}
              className={cn(
                'border border-hairline px-3.5 py-2 text-[0.875rem] transition-colors duration-300 first:border-e-0',
                layer === key ? 'bg-gold/12 text-ivory' : 'text-mist hover:text-ivory',
              )}
            >
              {label} <span className="data ms-1 text-[0.75rem] text-mist">{n}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={mode === 'list'}
          onClick={() => setMode((m) => (m === 'map' ? 'list' : 'map'))}
          className="text-[0.9375rem] text-glacier underline-offset-4 hover:underline"
        >
          {mode === 'map' ? 'Show as a list' : 'Show the map'}
        </button>
      </div>

      {mode === 'list' ? (
        <ul className="grid gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3" aria-label="Places on the map">
          {shown.map((p) => (
            <li key={p.slug} className="bg-obsidian">
              <Link href={originHref(p.slug)} className="group grid gap-1 px-5 py-4">
                <span className="text-[1.0625rem] text-ivory group-hover:text-gold">{p.name}</span>
                <span className="text-[0.8125rem] text-mist">{[p.region, p.kind !== 'country' ? p.country : null].filter(Boolean).join(', ') || 'Country'}</span>
                <span className="data text-[0.75rem] text-mist">{p.count ? `${p.count} on sale` : 'None on sale now'}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div
          ref={stage}
          tabIndex={0}
          role="region"
          aria-label="World map of gem origins. Drag to move; use plus and minus to zoom."
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            zoomAt(0.5, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
          }}
          onClickCapture={(e) => {
            if (suppressClick.current) {
              e.preventDefault()
              e.stopPropagation()
              suppressClick.current = false
            }
          }}
          style={{ touchAction: zoomedOut ? 'pan-y' : 'none' }}
          className="facet-frame relative aspect-square cursor-grab overflow-hidden select-none [--facet-fill:transparent] [--facet:18px] active:cursor-grabbing sm:aspect-[16/10] lg:aspect-[1000/470]"
        >
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_62%_42%,#0f0f13,#0a0a0c_72%)]" />
          <svg aria-hidden viewBox={`${view.x} ${view.y} ${view.w} ${vh}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
            <use href="/maps/world.svg#world" />
            {/* A finer grid fades in when zoomed: inland places have no coastline nearby */}
            <use href="/maps/world.svg#fine" style={{ opacity: Math.min(Math.max((260 - view.w) / 180, 0), 1) }} />
          </svg>

          {/* Zoomed into Gilgit-Baltistan, the hand-drawn terrain of the home page fades in */}
          {size && view.w < 150 ? (
            <div
              aria-hidden
              className="pointer-events-none absolute"
              style={{
                left: ((GB_BOX.x - view.x) / view.w) * sw,
                top: ((GB_BOX.y - view.y) / view.w) * sw,
                width: (GB_BOX.w / view.w) * sw,
                height: (GB_BOX.h / view.w) * sw,
                opacity: Math.min((150 - view.w) / 70, 1),
                maskImage: 'radial-gradient(ellipse at center, #000 55%, transparent 78%)',
              }}
            >
              <GbTerrain />
            </div>
          ) : null}

          {size ? (
            <ul className="absolute inset-0">
              {groups.map((g) => {
                if (!inside(g.x, g.y)) return null
                if (g.members.length > 1) {
                  const stones = g.members.reduce((s, m) => s + m.count, 0)
                  const where = g.members.length <= 3 ? g.members.map((m) => m.name).join(', ') : [...new Set(g.members.map((m) => m.region ?? m.country ?? m.name))].join(', ')
                  return (
                    <li key={g.ids.join()} className="absolute hover:z-10 focus-within:z-10" style={{ left: g.x, top: g.y }}>
                      <button
                        type="button"
                        aria-expanded={openCluster ? openCluster.slugs.join() === g.ids.join() : undefined}
                        onClick={() => {
                          setOpen(null)
                          // Places about 10 km apart never separate on screen: list them instead
                          if (view.w <= MIN_W * 1.25) setOpenCluster((c) => (c?.slugs.join() === g.ids.join() ? null : { slugs: g.ids, x: g.x, y: g.y }))
                          else {
                            setOpenCluster(null)
                            fitPoints(g.members)
                          }
                        }}
                        className="group/c flex -translate-x-[13px] -translate-y-[13px] items-center gap-2.5"
                      >
                        <span className="relative flex size-[26px] items-center justify-center">
                          <span className="absolute inset-[3px] rotate-45 border border-gold bg-obsidian/80 shadow-[0_0_22px_6px_rgba(198,161,91,0.3)] transition-transform duration-500 ease-gem group-hover/c:scale-110" />
                          <span className="data relative text-[0.6875rem] text-gold">{g.members.length}</span>
                        </span>
                        <span className="sr-only">
                          {g.members.length} places: {where}
                          {stones ? `, ${stones} stones on sale` : ''}. {view.w <= MIN_W * 1.25 ? 'Show the list.' : 'Zoom in.'}
                        </span>
                        <span aria-hidden className="hidden bg-obsidian/70 px-1.5 py-0.5 text-[0.8125rem] whitespace-nowrap text-ivory group-hover/c:text-gold sm:inline">
                          {where}
                          {stones ? <span className="data ms-1.5 text-[0.75rem] text-mist">{stones}</span> : null}
                        </span>
                      </button>
                    </li>
                  )
                }
                const p = g.members[0]
                return (
                  <li key={p.slug} className="absolute hover:z-10 focus-within:z-10" style={{ left: g.x, top: g.y }}>
                    <Link
                      href={originHref(p.slug)}
                      aria-haspopup="dialog"
                      aria-expanded={open === p.slug}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                        e.preventDefault()
                        setOpenCluster(null)
                        setOpen((o) => (o === p.slug ? null : p.slug))
                      }}
                      className="group/m flex -translate-x-[7px] -translate-y-[7px] items-center gap-2.5 focus-visible:outline-offset-4"
                    >
                      <span className="relative block size-3.5">
                        <span className="absolute inset-0 rotate-45 bg-gold shadow-[0_0_18px_6px_rgba(198,161,91,0.45)] transition-transform duration-500 ease-gem group-hover/m:scale-125" />
                      </span>
                      <span className={cn('bg-obsidian/70 px-1.5 py-0.5 text-[0.8125rem] whitespace-nowrap text-ivory group-hover/m:text-gold', !labels && 'sr-only group-hover/m:not-sr-only group-focus-visible/m:not-sr-only')}>
                        {p.name}
                        {p.count ? <span className="data ms-1.5 text-[0.75rem] text-mist">{p.count}</span> : null}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : null}

          {openPoint && openPos ? (
            <div
              role="dialog"
              aria-label={openPoint.name}
              className="facet absolute z-10 w-[min(18rem,calc(100%-2rem))] bg-basalt p-5 shadow-[0_18px_50px_rgba(0,0,0,0.6)] [--facet:12px]"
              style={{
                left: Math.min(Math.max(openPos.x - 144, 16), sw - 16 - Math.min(288, sw - 32)),
                ...(openPos.y > sh * 0.55 ? { bottom: sh - openPos.y + 18 } : { top: openPos.y + 18 }),
              }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-[1.625rem] leading-none font-light text-ivory">{openPoint.name}</p>
                  <p className="mt-2 text-[0.8125rem] text-mist">
                    {[openPoint.region, openPoint.kind !== 'country' ? openPoint.country : null].filter(Boolean).join(', ')}
                  </p>
                </div>
                <button type="button" onClick={() => setOpen(null)} className="-me-1 -mt-1 p-1 text-mist hover:text-ivory" aria-label="Close">
                  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              {openPoint.gems.length ? (
                <p className="mt-4 text-[0.875rem] leading-relaxed text-ivory/90">
                  <span className="label me-2 text-[0.6875rem] text-gold">Gems</span>
                  {openPoint.gems.slice(0, 10).map((g, i) => (
                    <span key={g.slug}>
                      {i ? ', ' : ''}
                      <Link href={gemHref(g.slug)} className="hover:text-gold">
                        {g.name}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
              <p className="data mt-3 text-[0.8125rem] text-mist">{openPoint.count ? `${openPoint.count} on sale now` : 'None on sale now'}</p>
              <Link href={originHref(openPoint.slug)} className="mt-4 inline-block text-[0.9375rem] text-glacier underline-offset-4 hover:underline">
                {openPoint.count ? 'View stones' : `About ${openPoint.name}`}
              </Link>
            </div>
          ) : null}

          {openCluster ? (
            <div
              role="dialog"
              aria-label="Places here"
              className="facet absolute z-10 w-[min(18rem,calc(100%-2rem))] bg-basalt p-5 shadow-[0_18px_50px_rgba(0,0,0,0.6)] [--facet:12px]"
              style={{
                left: Math.min(Math.max(openCluster.x - 144, 16), sw - 16 - Math.min(288, sw - 32)),
                ...(openCluster.y > sh * 0.55 ? { bottom: sh - openCluster.y + 22 } : { top: openCluster.y + 22 }),
              }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="label text-[0.6875rem] text-gold">Places here</p>
                <button type="button" onClick={() => setOpenCluster(null)} className="-me-1 -mt-1 p-1 text-mist hover:text-ivory" aria-label="Close">
                  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <ul className="mt-3 grid gap-2">
                {openCluster.slugs
                  .map((s) => shown.find((p) => p.slug === s))
                  .filter((p): p is MapPoint => Boolean(p))
                  .map((p) => (
                    <li key={p.slug}>
                      <Link href={originHref(p.slug)} className="text-[1rem] text-ivory hover:text-gold">
                        {p.name}
                      </Link>
                      <span className="data ms-2 text-[0.75rem] text-mist">{p.count ? `${p.count} on sale` : 'none on sale'}</span>
                    </li>
                  ))}
              </ul>
              {gbHref && openCluster.slugs.some((s) => shown.find((p) => p.slug === s)?.gb) ? (
                <a href={gbHref} className="mt-4 inline-block text-[0.875rem] text-glacier underline-offset-4 hover:underline">
                  See them on the Gilgit-Baltistan map
                </a>
              ) : null}
            </div>
          ) : null}

          <div className="absolute end-3 bottom-3 flex flex-col border border-hairline bg-obsidian/80" onPointerDown={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => zoomAt(0.6)} className="grid size-10 place-items-center text-ivory hover:text-gold" aria-label="Zoom in">
              <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 5v14M5 12h14" /></svg>
            </button>
            <button type="button" onClick={() => zoomAt(1 / 0.6)} disabled={zoomedOut} className="grid size-10 place-items-center border-t border-hairline text-ivory hover:text-gold disabled:text-mist/40" aria-label="Zoom out">
              <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14" /></svg>
            </button>
          </div>

          <p aria-hidden className={cn('pointer-events-none absolute start-1/2 top-4 -translate-x-1/2 bg-obsidian/85 px-3 py-1.5 text-[0.8125rem] text-ivory transition-opacity duration-300', hint ? 'opacity-100' : 'opacity-0')}>
            Hold Ctrl (or ⌘) and scroll to zoom
          </p>
        </div>
      )}

      {mode === 'map' ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.875rem]" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => animateTo(home())} className="text-mist hover:text-ivory">
            Whole world
          </button>
          {countries.map(([c, pts]) => (
            <button key={c} type="button" onClick={() => fitPoints(pts)} className="text-mist hover:text-ivory">
              {c}
            </button>
          ))}
          <span className="data ms-auto text-[0.75rem] text-mist">
            {shown.length} {shown.length === 1 ? 'place' : 'places'}
            {total ? `, ${total} stones` : ''}
          </span>
        </div>
      ) : null}
    </div>
  )
}
