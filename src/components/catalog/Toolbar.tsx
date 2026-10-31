'use client'

import { useEffect, useRef, useState } from 'react'

import { useLenis } from '@/components/motion/SmoothScroll'
import { Icon } from '@/components/ui/Icon'
import { SORTS, type SortKey } from '@/lib/catalog/filters'
import type { FacetOptions } from '@/lib/catalog/queries'
import { cn } from '@/utilities/ui'

import { useCatalog } from './CatalogProvider'
import { FilterPanel } from './FilterPanel'

export function SortSelect() {
  const { filters, update } = useCatalog()
  return (
    <label className="flex items-center gap-3">
      <span className="label hidden text-mist sm:inline">Sort</span>
      <span className="relative">
        <select
          aria-label="Sort stones"
          value={filters.sort}
          onChange={(e) => update({ sort: e.target.value as SortKey, page: filters.page })}
          className="h-11 appearance-none border border-graphite bg-obsidian ps-3 pe-9 text-[0.875rem] text-ivory focus:border-gold focus:outline-none"
        >
          {Object.entries(SORTS).map(([key, s]) => (
            <option key={key} value={key}>
              {s.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevron"
          size={14}
          className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-mist"
        />
      </span>
    </label>
  )
}

/** Gallery (collectors) ↔ Dealer (trade) view toggle (spec 4.5 #7). */
export function ViewToggle() {
  const { filters, update } = useCatalog()
  const btn = (active: boolean) =>
    cn(
      'h-11 px-4 text-[0.75rem] font-medium tracking-[0.16em] uppercase transition-colors',
      active ? 'bg-ivory text-obsidian' : 'text-mist hover:text-ivory',
    )
  return (
    <div role="group" aria-label="View" className="flex border border-graphite">
      <button
        type="button"
        aria-pressed={filters.view === 'gallery'}
        className={btn(filters.view === 'gallery')}
        onClick={() => update({ view: 'gallery', page: filters.page })}
      >
        Gallery
      </button>
      <button
        type="button"
        aria-pressed={filters.view === 'dealer'}
        className={btn(filters.view === 'dealer')}
        onClick={() => update({ view: 'dealer', page: filters.page })}
      >
        Dealer
      </button>
    </div>
  )
}

/** Mobile filter sheet: full screen, results update live behind it. */
export function MobileFilters({ options, total, activeCount }: { options: FacetOptions; total: number; activeCount: number }) {
  const [open, setOpen] = useState(false)
  const lenis = useLenis()
  const dialog = useRef<HTMLDialogElement>(null)
  const { pending } = useCatalog()
  // The desktop sidebar already has the filters; on phones they are built on first open,
  // so the page does not carry them twice (Update 02+03 A1)
  const [built, setBuilt] = useState(false)
  if (open && !built) setBuilt(true)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      lenis?.stop()
    } else if (!open && d.open) {
      d.close()
      lenis?.start()
    }
  }, [open, lenis])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center gap-2.5 border border-graphite px-4 text-[0.75rem] font-medium tracking-[0.16em] text-ivory uppercase lg:hidden"
      >
        Filters
        {activeCount ? <span className="data text-gold">{activeCount}</span> : null}
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-obsidian p-0 text-ivory backdrop:bg-black/60 lg:hidden"
        aria-label="Filters"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-hairline px-5">
            <p className="label text-ivory">Filters</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex size-11 items-center justify-center text-ivory"
            >
              <Icon name="close" />
              <span className="sr-only">Close filters</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5" data-lenis-prevent>
            {built ? <FilterPanel options={options} /> : null}
          </div>
          <div className="shrink-0 border-t border-hairline p-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="facet-frame h-13 w-full text-[0.8125rem] font-medium tracking-[0.16em] text-obsidian uppercase [--facet-border:var(--gold)] [--facet-fill:var(--gold)] [--facet:10px]"
            >
              {pending ? 'Updating…' : `Show ${total} ${total === 1 ? 'stone' : 'stones'}`}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
