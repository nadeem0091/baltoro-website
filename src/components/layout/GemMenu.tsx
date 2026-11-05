'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { Icon } from '@/components/ui/Icon'
import type { MenuGemKind, MenuGemType } from '@/lib/queries'
import { cn } from '@/utilities/ui'

export type GemMenuLabels = {
  byGem: string
  allGems: string
  findType: string
  backToGems: string
  /** "All {gem}" */
  allOf: string
  noTypeMatch: string
}

const FIND_BOX_FROM = 10
const HOVER_DELAY = 110

/** Moves focus among the links of a list with the arrow keys. */
function moveFocus(list: HTMLElement | null, from: Element | null, step: 1 | -1) {
  if (!list) return
  const links = [...list.querySelectorAll<HTMLElement>('a, input')]
  const at = links.indexOf(from as HTMLElement)
  links[(at + step + links.length) % links.length]?.focus()
}

/** One gem's types, its "All" link and, for long lists, a small search box. */
function TypesPanel({
  gem,
  labels,
  onBack,
  id,
}: {
  gem: MenuGemType
  labels: GemMenuLabels
  onBack: () => void
  id: string
}) {
  const [query, setQuery] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const needle = query.trim().toLowerCase()
  const types = needle ? gem.types.filter((t) => t.name.toLowerCase().includes(needle)) : gem.types

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      moveFocus(panel.current, document.activeElement, e.key === 'ArrowDown' ? 1 : -1)
    } else if (e.key === 'ArrowLeft' && (e.target as HTMLElement).tagName !== 'INPUT') {
      e.preventDefault()
      onBack()
    }
  }

  return (
    <div ref={panel} id={id} onKeyDown={onKeyDown} className="flex max-h-[23rem] flex-col">
      <div
        className="flex items-baseline justify-between gap-6 border-b pb-4"
        style={{ borderColor: gem.color }}
      >
        <Link
          href={`/gems/${gem.slug}`}
          className="font-display text-[1.75rem] leading-tight text-ivory hover:text-gold"
        >
          {labels.allOf.replace('{gem}', gem.name)}
        </Link>
        <span className="data text-[0.8125rem] text-mist">{gem.count}</span>
      </div>
      {gem.types.length >= FIND_BOX_FROM ? (
        <div className="mt-4 flex items-center gap-2.5 border-b border-hairline focus-within:border-gold">
          <Icon name="search" size={16} className="shrink-0 text-mist" />
          <input
            type="search"
            aria-label={labels.findType}
            placeholder={labels.findType}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 min-w-0 flex-1 bg-transparent text-[0.9375rem] text-ivory placeholder:text-mist-dim focus:outline-none"
          />
        </div>
      ) : null}
      <ul
        className="mt-3 grid grid-cols-2 content-start gap-x-8 overflow-y-auto pe-2"
        data-lenis-prevent
      >
        {types.map((t) => (
          <li key={t.slug}>
            <TypeLink type={t} />
          </li>
        ))}
        {!types.length ? (
          <li className="col-span-2 py-2 text-[0.9375rem] text-mist">{labels.noTypeMatch}</li>
        ) : null}
      </ul>
    </div>
  )
}

function TypeLink({ type, large }: { type: MenuGemKind; large?: boolean }) {
  return (
    <Link
      href={`/gems/${type.slug}`}
      className={cn(
        'flex items-center gap-2.5 text-ivory/90 transition-colors hover:text-gold',
        large ? 'min-h-12 text-[1.0625rem]' : 'py-1.5 text-[0.9375rem]',
      )}
    >
      <span
        aria-hidden
        className="size-1.5 shrink-0 rotate-45"
        style={{ background: type.color }}
      />
      <span className="min-w-0 flex-1 truncate">{type.name}</span>
      {type.count ? <span className="data text-[0.75rem] text-mist">{type.count}</span> : null}
    </Link>
  )
}

/**
 * Desktop: the gem list. Hovering or focusing a gem (or tapping it, on a touch screen) shows
 * its types in place of `rest`, the Form and Color columns, so nothing floats over the panel.
 * Arrow keys move through the gems, right goes into the types, left comes back, Esc steps out.
 */
export function GemMegaColumns({
  gems,
  labels,
  open,
  rest,
}: {
  gems: MenuGemType[]
  labels: GemMenuLabels
  open: boolean
  rest: ReactNode
}) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const list = useRef<HTMLUListElement>(null)
  const panelSide = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const lastPointer = useRef('mouse')
  const panelId = useId()

  // Every time the menu opens it starts from the plain view
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    setActiveSlug(null)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const active = gems.find((g) => g.slug === activeSlug && g.types.length) ?? null
  const show = (slug: string, delay = 0) => {
    window.clearTimeout(timer.current)
    if (delay) timer.current = window.setTimeout(() => setActiveSlug(slug), delay)
    else setActiveSlug(slug)
  }

  const focusGem = (slug: string) =>
    list.current?.querySelector<HTMLElement>(`[data-gem="${slug}"]`)?.focus()

  const onGemKey = (e: KeyboardEvent<HTMLAnchorElement>, gem: MenuGemType) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      moveFocus(list.current, e.currentTarget, e.key === 'ArrowDown' ? 1 : -1)
    } else if (e.key === 'ArrowRight' && gem.types.length) {
      e.preventDefault()
      show(gem.slug)
      requestAnimationFrame(() => panelSide.current?.querySelector<HTMLElement>('a')?.focus())
    }
  }

  // Esc first closes an open flyout, then (the header's own handler) the menu
  const onEscape = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && active) {
      e.stopPropagation()
      const slug = active.slug
      setActiveSlug(null)
      requestAnimationFrame(() => focusGem(slug))
    }
  }

  return (
    <>
      <div className="col-span-5" onKeyDownCapture={onEscape}>
        <p className="label mb-5 text-gold">{labels.byGem}</p>
        <ul ref={list} className="grid grid-cols-2 gap-x-8 gap-y-1">
          {gems.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/gems/${g.slug}`}
                data-gem={g.slug}
                aria-expanded={g.types.length ? activeSlug === g.slug : undefined}
                aria-controls={g.types.length && activeSlug === g.slug ? panelId : undefined}
                onPointerDown={(e) => {
                  lastPointer.current = e.pointerType
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') show(g.slug, HOVER_DELAY)
                }}
                onPointerLeave={() => window.clearTimeout(timer.current)}
                onFocus={() => show(g.slug)}
                onKeyDown={(e) => onGemKey(e, g)}
                onClick={(e) => {
                  // Touch screens have no hover: the first tap opens the types
                  if (lastPointer.current === 'touch' && g.types.length && activeSlug !== g.slug) {
                    e.preventDefault()
                    show(g.slug)
                  }
                }}
                className={cn(
                  'group/gem flex items-center gap-3 py-1.5 font-display text-[1.375rem] leading-tight transition-colors hover:text-ivory',
                  activeSlug === g.slug ? 'text-gold' : 'text-ivory/90',
                )}
              >
                <span
                  aria-hidden
                  className="size-2 shrink-0 rotate-45 transition-transform duration-500 ease-gem group-hover/gem:scale-150"
                  style={{ background: g.color }}
                />
                {g.name}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/gems"
          className="mt-6 inline-block text-[0.9375rem] text-glacier underline-offset-4 hover:underline"
        >
          {labels.allGems}
        </Link>
      </div>
      <div ref={panelSide} className="col-span-7 min-h-[23rem]" onKeyDownCapture={onEscape}>
        {active ? (
          <TypesPanel
            key={active.slug}
            id={panelId}
            gem={active}
            labels={labels}
            onBack={() => focusGem(active.slug)}
          />
        ) : (
          <div className="grid grid-cols-7 gap-10">{rest}</div>
        )}
      </div>
    </>
  )
}

/** Phones: gems with types open a second step with a back button and big tap targets. */
export function GemDrillDown({ gems, labels }: { gems: MenuGemType[]; labels: GemMenuLabels }) {
  const [drill, setDrill] = useState<string | null>(null)
  const gem = gems.find((g) => g.slug === drill) ?? null
  const heading = useRef<HTMLButtonElement>(null)
  const returnTo = useRef<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (gem) heading.current?.focus()
    else if (returnTo.current)
      listRef.current?.querySelector<HTMLElement>(`[data-gem="${returnTo.current}"]`)?.focus()
  }, [gem])

  if (gem) {
    return (
      <div>
        <button
          ref={heading}
          type="button"
          onClick={() => setDrill(null)}
          className="-ms-1 inline-flex min-h-12 items-center gap-2 px-1 text-[0.9375rem] text-mist hover:text-ivory"
        >
          <Icon name="chevron" size={18} className="rotate-90" />
          {labels.backToGems}
        </button>
        <Link
          href={`/gems/${gem.slug}`}
          className="flex min-h-14 items-center justify-between gap-4 border-b font-display text-[1.75rem] leading-tight text-ivory"
          style={{ borderColor: gem.color }}
        >
          {labels.allOf.replace('{gem}', gem.name)}
          <span className="data text-[0.8125rem] text-mist">{gem.count}</span>
        </Link>
        <ul className="mt-2">
          {gem.types.map((t) => (
            <li key={t.slug} className="border-b border-hairline">
              <TypeLink type={t} large />
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <ul ref={listRef}>
        {gems.map((g) => (
          <li key={g.slug} className="border-b border-hairline">
            {g.types.length ? (
              <button
                type="button"
                data-gem={g.slug}
                aria-label={`${g.name}: ${g.types.length}`}
                onClick={() => {
                  returnTo.current = g.slug
                  setDrill(g.slug)
                }}
                className="flex min-h-12 w-full items-center gap-2.5 text-start text-[1.0625rem] text-ivory/90"
              >
                <span
                  aria-hidden
                  className="size-1.5 shrink-0 rotate-45"
                  style={{ background: g.color }}
                />
                <span className="min-w-0 flex-1 truncate">{g.name}</span>
                <Icon name="chevron" size={18} className="-rotate-90 text-mist" />
              </button>
            ) : (
              <Link
                href={`/gems/${g.slug}`}
                data-gem={g.slug}
                className="flex min-h-12 items-center gap-2.5 text-[1.0625rem] text-ivory/90"
              >
                <span
                  aria-hidden
                  className="size-1.5 shrink-0 rotate-45"
                  style={{ background: g.color }}
                />
                <span className="min-w-0 flex-1 truncate">{g.name}</span>
                {g.count ? <span className="data text-[0.75rem] text-mist">{g.count}</span> : null}
              </Link>
            )}
          </li>
        ))}
      </ul>
      <Link
        href="/gems"
        className="text-[0.9375rem] text-glacier underline-offset-4 hover:underline"
      >
        {labels.allGems}
      </Link>
    </div>
  )
}
