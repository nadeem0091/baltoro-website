'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { Icon } from '@/components/ui/Icon'
import { cn } from '@/utilities/ui'

export type MenuColor = { name: string; slug: string; hex: string; hex2: string | null; count: number }
type Shade = MenuColor

export type ColorMenuLabels = {
  byColor: string
  allColors: string
  backToColors: string
  /** "All {gem}": the same wording as the gems */
  allOf: string
}

const swatch = (c: { hex: string; hex2: string | null }) => (c.hex2 ? `linear-gradient(135deg, ${c.hex}, ${c.hex2})` : c.hex)

const shadeHref = (family: string, slug: string) => `/color/${family}?shade=${slug}`

/** Shades are fetched once, the first time they are needed. */
let shadesPromise: Promise<Record<string, Shade[]>> | null = null
function useShades(wanted: boolean) {
  const [shades, setShades] = useState<Record<string, Shade[]>>({})
  useEffect(() => {
    if (!wanted) return
    let alive = true
    shadesPromise ??= fetch('/menu-shades.json')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
    shadesPromise.then((s) => {
      if (alive) setShades(s)
    })
    return () => {
      alive = false
    }
  }, [wanted])
  return shades
}

function ShadeLink({ family, shade, large }: { family: string; shade: Shade; large?: boolean }) {
  return (
    <Link
      href={shadeHref(family, shade.slug)}
      className={cn('flex items-center gap-2.5 text-ivory/90 transition-colors hover:text-gold', large ? 'min-h-12 text-[1.0625rem]' : 'py-1.5 text-[0.9375rem]')}
    >
      <span aria-hidden className="size-3 shrink-0 border border-white/15" style={{ background: swatch(shade) }} />
      <span className="min-w-0 flex-1 truncate">{shade.name}</span>
      {shade.count ? <span className="data text-[0.75rem] text-mist">{shade.count}</span> : null}
    </Link>
  )
}

/**
 * Desktop: every family as a named swatch tile. Hovering, focusing or tapping one shows its
 * shades in place of `beside` (the Form list), so nothing floats over the panel. Arrow keys
 * move through the tiles, left goes into the shades, right comes back, Esc steps out.
 */
export function ColorMegaColumns({
  colors,
  labels,
  open,
  beside,
  below,
}: {
  colors: MenuColor[]
  labels: ColorMenuLabels
  open: boolean
  beside: ReactNode
  below: ReactNode
}) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const shades = useShades(open)
  const tiles = useRef<HTMLUListElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const lastPointer = useRef('mouse')
  const timer = useRef<number | undefined>(undefined)

  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    setActiveSlug(null)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const active = colors.find((c) => c.slug === activeSlug) ?? null
  const activeShades = active ? (shades[active.slug] ?? []) : []
  const focusTile = (slug: string) => tiles.current?.querySelector<HTMLElement>(`[data-color="${slug}"]`)?.focus()

  const onTileKey = (e: KeyboardEvent<HTMLAnchorElement>, c: MenuColor) => {
    const links = [...(tiles.current?.querySelectorAll<HTMLElement>('a') ?? [])]
    const at = links.indexOf(e.currentTarget)
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      links[(at + 1) % links.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      links[(at - 1 + links.length) % links.length]?.focus()
    } else if (e.key === 'ArrowLeft' && (shades[c.slug] ?? []).length) {
      e.preventDefault()
      setActiveSlug(c.slug)
      requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('a')?.focus())
    }
  }

  const onEscape = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && active) {
      e.stopPropagation()
      const slug = active.slug
      setActiveSlug(null)
      requestAnimationFrame(() => focusTile(slug))
    }
  }

  return (
    <>
      <div className="col-span-3" ref={panel} onKeyDownCapture={onEscape}>
        {active && activeShades.length ? (
          <div
            className="flex max-h-[23rem] flex-col"
            onKeyDown={(e) => {
              const links = [...(panel.current?.querySelectorAll<HTMLElement>('a') ?? [])]
              const at = links.indexOf(document.activeElement as HTMLElement)
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                links[(at + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length]?.focus()
              } else if (e.key === 'ArrowRight') {
                e.preventDefault()
                focusTile(active.slug)
              }
            }}
          >
            <Link
              href={`/color/${active.slug}`}
              className="flex items-baseline justify-between gap-4 border-b pb-3 font-display text-[1.375rem] leading-tight text-ivory hover:text-gold"
              style={{ borderColor: active.hex }}
            >
              {labels.allOf.replace('{gem}', active.name)}
              <span className="data text-[0.8125rem] text-mist">{active.count}</span>
            </Link>
            <ul className="mt-2 overflow-y-auto pe-2" data-lenis-prevent>
              {activeShades.map((s) => (
                <li key={s.slug}>
                  <ShadeLink family={active.slug} shade={s} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          beside
        )}
      </div>
      <div className="col-span-4" onKeyDownCapture={onEscape}>
        <p className="label mb-5 text-gold">{labels.byColor}</p>
        <ul ref={tiles} className="grid grid-cols-4 gap-x-2 gap-y-3">
          {colors.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/color/${c.slug}`}
                data-color={c.slug}
                aria-expanded={activeSlug === c.slug}
                onPointerDown={(e) => {
                  lastPointer.current = e.pointerType
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return
                  window.clearTimeout(timer.current)
                  timer.current = window.setTimeout(() => setActiveSlug(c.slug), 110)
                }}
                onPointerLeave={() => window.clearTimeout(timer.current)}
                onFocus={() => setActiveSlug(c.slug)}
                onKeyDown={(e) => onTileKey(e, c)}
                onClick={(e) => {
                  // Touch screens have no hover: the first tap opens the shades
                  if (lastPointer.current === 'touch' && activeSlug !== c.slug) {
                    e.preventDefault()
                    setActiveSlug(c.slug)
                  }
                }}
                className="group/hue block"
              >
                <span
                  aria-hidden
                  className={cn(
                    'facet block h-9 [--facet:8px] transition-transform duration-500 ease-gem group-hover/hue:scale-y-[1.08]',
                    activeSlug === c.slug && 'scale-y-[1.08]',
                  )}
                  style={{ background: swatch(c) }}
                />
                <span className={cn('mt-1.5 block truncate text-[0.75rem]', activeSlug === c.slug ? 'text-gold' : 'text-mist group-hover/hue:text-ivory')}>
                  {c.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/colors" className="mt-4 inline-block text-[0.9375rem] text-glacier underline-offset-4 hover:underline">
          {labels.allColors}
        </Link>
        {below}
      </div>
    </>
  )
}

/** Phones: a family with shades opens a second step, with a back button and big tap targets. */
export function ColorDrillDown({ colors, labels }: { colors: MenuColor[]; labels: ColorMenuLabels }) {
  const [drill, setDrill] = useState<string | null>(null)
  const shades = useShades(true)
  const family = colors.find((c) => c.slug === drill) ?? null
  const back = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const returnTo = useRef<string | null>(null)

  useEffect(() => {
    if (family) back.current?.focus()
    else if (returnTo.current) list.current?.querySelector<HTMLElement>(`[data-color="${returnTo.current}"]`)?.focus()
  }, [family])

  if (family) {
    return (
      <div>
        <button ref={back} type="button" onClick={() => setDrill(null)} className="-ms-1 inline-flex min-h-12 items-center gap-2 px-1 text-[0.9375rem] text-mist hover:text-ivory">
          <Icon name="chevron" size={18} className="rotate-90" />
          {labels.backToColors}
        </button>
        <Link
          href={`/color/${family.slug}`}
          className="flex min-h-14 items-center justify-between gap-4 border-b font-display text-[1.75rem] leading-tight text-ivory"
          style={{ borderColor: family.hex }}
        >
          {labels.allOf.replace('{gem}', family.name)}
          <span className="data text-[0.8125rem] text-mist">{family.count}</span>
        </Link>
        <ul className="mt-2">
          {(shades[family.slug] ?? []).map((s) => (
            <li key={s.slug} className="border-b border-hairline">
              <ShadeLink family={family.slug} shade={s} large />
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <p className="label text-gold">{labels.byColor}</p>
      <ul ref={list} className="grid grid-cols-2 gap-x-6">
        {colors.map((c) => (
          <li key={c.slug} className="border-b border-hairline">
            <button
              type="button"
              data-color={c.slug}
              onClick={() => {
                returnTo.current = c.slug
                setDrill(c.slug)
              }}
              className="flex min-h-12 w-full items-center gap-2.5 text-start text-[1.0625rem] text-ivory/90"
            >
              <span aria-hidden className="size-4 shrink-0 border border-white/15" style={{ background: swatch(c) }} />
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <Link href="/colors" className="text-[0.9375rem] text-glacier underline-offset-4 hover:underline">
        {labels.allColors}
      </Link>
    </div>
  )
}
