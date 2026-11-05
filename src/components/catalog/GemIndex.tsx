'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { cn } from '@/utilities/ui'

export type GemIndexEntry = {
  name: string
  slug: string
  color: string
  colorFamily: string | null
  parent: string | null
  aliases: string[]
  foundInPakistan: boolean
  count: number
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const firstLetter = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .charAt(0)
    .toUpperCase()

/** The A–Z of gems, with the letter, color and Pakistan filters (Update 02+03 B3). */
export function GemIndex({ entries, colors }: { entries: GemIndexEntry[]; colors: { value: string; label: string }[] }) {
  const [letter, setLetter] = useState<string | null>(null)
  const [color, setColor] = useState('')
  const [pakistan, setPakistan] = useState(false)

  const matching = useMemo(
    () => entries.filter((e) => (!color || e.colorFamily === color) && (!pakistan || e.foundInPakistan)),
    [entries, color, pakistan],
  )
  const present = useMemo(() => new Set(matching.map((e) => firstLetter(e.name))), [matching])
  const groups = useMemo(() => {
    const shown = letter ? matching.filter((e) => firstLetter(e.name) === letter) : matching
    const map = new Map<string, GemIndexEntry[]>()
    for (const e of [...shown].sort((a, b) => a.name.localeCompare(b.name))) {
      const l = firstLetter(e.name)
      map.set(l, [...(map.get(l) ?? []), e])
    }
    return [...map]
  }, [matching, letter])

  const usedColors = colors.filter((c) => entries.some((e) => e.colorFamily === c.value))
  const total = groups.reduce((sum, [, list]) => sum + list.length, 0)

  return (
    <div>
      <div className="grid gap-5 border-b border-hairline pb-6">
        <nav aria-label="By letter">
          <ul className="flex flex-wrap gap-x-1 gap-y-1">
            <li>
              <button
                type="button"
                aria-pressed={!letter}
                onClick={() => setLetter(null)}
                className={cn('h-10 px-2.5 text-[0.9375rem] transition-colors', !letter ? 'text-gold' : 'text-mist hover:text-ivory')}
              >
                All
              </button>
            </li>
            {LETTERS.map((l) => (
              <li key={l}>
                <button
                  type="button"
                  aria-pressed={letter === l}
                  disabled={!present.has(l)}
                  onClick={() => setLetter(l)}
                  className={cn(
                    'size-10 font-display text-[1.25rem] transition-colors disabled:text-graphite',
                    letter === l ? 'text-gold' : 'text-ivory/90 hover:text-gold',
                  )}
                >
                  {l}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[0.9375rem] text-mist">
          <label className="flex items-center gap-3">
            Color
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-10 border border-graphite bg-obsidian px-3 text-ivory"
            >
              <option value="">All colors</option>
              {usedColors.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="check-row">
            <input type="checkbox" className="sr-only" checked={pakistan} onChange={(e) => setPakistan(e.target.checked)} />
            <span aria-hidden className="check-box">
              <svg viewBox="0 0 12 12">
                <use href="#bt-check" />
              </svg>
            </span>
            Found in Pakistan
          </label>
          <p className="data ms-auto text-[0.875rem]" aria-live="polite">
            {total} {total === 1 ? 'name' : 'names'}
          </p>
        </div>
      </div>

      {groups.length ? (
        <div className="grid gap-12 pt-10">
          {groups.map(([l, list]) => (
            <section key={l} aria-label={l} className="grid gap-4 md:grid-cols-[6rem_minmax(0,1fr)]">
              <h2 className="font-display text-[3rem] leading-none text-gold/70">{l}</h2>
              <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((e) => (
                  <li key={e.slug} className="border-b border-hairline">
                    <Link href={`/gems/${e.slug}`} className="group flex min-h-14 items-center gap-3 py-2">
                      <span aria-hidden className="size-2 shrink-0 rotate-45" style={{ background: e.color }} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[1.375rem] leading-tight text-ivory group-hover:text-gold">{e.name}</span>
                        {e.parent || e.foundInPakistan ? (
                          <span className="block text-[0.8125rem] text-mist">
                            {e.parent}
                            {e.parent && e.foundInPakistan ? ', ' : ''}
                            {e.foundInPakistan ? <span className="text-glacier">found in Pakistan</span> : null}
                          </span>
                        ) : null}
                      </span>
                      {e.count ? <span className="data text-[0.8125rem] text-mist">{e.count}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="pt-10 text-mist">No gems match these filters. Clear a filter to see more.</p>
      )}
    </div>
  )
}
