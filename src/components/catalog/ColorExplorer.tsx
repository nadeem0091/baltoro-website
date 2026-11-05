'use client'

import Link from 'next/link'
import { useState } from 'react'

import { SATURATIONS, TONES } from '@/domain/colors'
import { cn } from '@/utilities/ui'

export type ExplorerFamily = {
  name: string
  slug: string
  hex: string
  hex2: string | null
  description: string | null
  spectrum: boolean
  count: number
}
export type ExplorerShade = {
  name: string
  slug: string
  family: string
  hex: string
  hex2: string | null
  description: string | null
  labOnly: boolean
  count: number
}

const swatch = (c: { hex: string; hex2: string | null }) => (c.hex2 ? `linear-gradient(135deg, ${c.hex}, ${c.hex2})` : c.hex)

/** Dark text on pale hues, ivory on deep ones, so a family's name is always readable. */
function inkFor(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#0A0A0C' : '#F3EEE5'
}

/**
 * The color explorer (Update 02+03 C): the spectrum as one band of light, then a family's
 * trade shades, then its stones, narrowed by tone and saturation. Every color is named.
 */
export function ColorExplorer({ families, shades }: { families: ExplorerFamily[]; shades: ExplorerShade[] }) {
  const hues = families.filter((f) => f.spectrum)
  const others = families.filter((f) => !f.spectrum)
  const [active, setActive] = useState((families.find((f) => f.count > 0) ?? families[0])?.slug)
  const [tone, setTone] = useState('')
  const [saturation, setSaturation] = useState('')

  const family = families.find((f) => f.slug === active)
  if (!family) return null
  const own = shades.filter((s) => s.family === family.slug)
  const trade = own.filter((s) => !s.labOnly)
  const lab = own.filter((s) => s.labOnly)
  const extras = [tone && `tone=${tone}`, saturation && `saturation=${saturation}`].filter(Boolean).join('&')
  const familyHref = `/color/${family.slug}${extras ? `?${extras}` : ''}`
  const shadeHref = (slug: string) => `/color/${family.slug}?shade=${slug}${extras ? `&${extras}` : ''}`

  const choice = (label: string, value: string, current: string, set: (v: string) => void) => (
    <button
      key={value}
      type="button"
      aria-pressed={current === value}
      onClick={() => set(current === value ? '' : value)}
      className={cn(
        'facet-frame tag h-9 px-3.5 text-[0.8125rem] tracking-normal normal-case',
        current === value ? 'tag-gold' : 'tag-quiet text-ivory/90 hover:text-gold',
      )}
    >
      {label}
    </button>
  )

  return (
    <div className="grid gap-10">
      <div role="group" aria-label="The color spectrum" className="flex h-44 sm:h-64">
        {hues.map((h) => {
          const on = h.slug === active
          return (
            <button
              key={h.slug}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(h.slug)}
              className={cn(
                'relative min-w-0 flex-1 overflow-hidden transition-[flex-grow] duration-700 ease-gem focus-visible:z-10',
                on && 'flex-[2.6]',
              )}
              style={{
                background: `linear-gradient(180deg, color-mix(in oklab, ${h.hex} 62%, #f3eee5) 0%, ${h.hex} 50%, color-mix(in oklab, ${h.hex} 62%, #0a0a0c) 100%)`,
                color: inkFor(h.hex),
              }}
            >
              <span className="absolute inset-x-0 bottom-3 mx-auto w-fit text-[0.8125rem] [writing-mode:vertical-rl] rotate-180">{h.name}</span>
            </button>
          )
        })}
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="Other colors">
        {others.map((o) => (
          <li key={o.slug}>
            <button
              type="button"
              aria-pressed={o.slug === active}
              onClick={() => setActive(o.slug)}
              className={cn(
                'flex min-h-12 w-full items-center gap-3 border px-3 text-start text-[0.9375rem] transition-colors',
                o.slug === active ? 'border-gold text-gold' : 'border-hairline text-ivory/90 hover:text-gold',
              )}
            >
              <span aria-hidden className="size-5 shrink-0 border border-white/15" style={{ background: swatch(o) }} />
              <span className="min-w-0 flex-1 truncate">{o.name}</span>
            </button>
          </li>
        ))}
      </ul>

      <section aria-live="polite" className="grid gap-10 border-t pt-10 lg:grid-cols-12" style={{ borderColor: family.hex }}>
        <div className="lg:col-span-4">
          <h2 className="font-display text-[clamp(2.25rem,1.8rem+2vw,3.5rem)] leading-none text-ivory">{family.name}</h2>
          {family.description ? <p className="mt-4 max-w-[42ch] text-mist">{family.description}</p> : null}

          <div className="mt-8 grid gap-5">
            <div>
              <p className="mb-2 text-[0.875rem] text-mist">Tone</p>
              <div className="flex flex-wrap gap-2">{TONES.map((t) => choice(t.label, t.value, tone, setTone))}</div>
            </div>
            <div>
              <p className="mb-2 text-[0.875rem] text-mist">Saturation</p>
              <div className="flex flex-wrap gap-2">{SATURATIONS.map((s) => choice(s.label, s.value, saturation, setSaturation))}</div>
            </div>
          </div>

          <Link
            href={familyHref}
            className="facet-frame mt-8 inline-flex h-12 items-center px-6 text-[0.8125rem] font-medium tracking-[0.16em] text-obsidian uppercase [--facet-border:var(--gold)] [--facet-fill:var(--gold)] [--facet:10px]"
          >
            {family.count ? `See ${family.count} ${family.count === 1 ? 'stone' : 'stones'}` : 'See this color'}
          </Link>
        </div>

        <div className="lg:col-span-8">
          {trade.length ? (
            <ul className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
              {trade.map((s) => (
                <li key={s.slug}>
                  <Link href={shadeHref(s.slug)} className="group block" title={s.description ?? undefined}>
                    <span aria-hidden className="facet block h-14 transition-transform duration-500 ease-gem [--facet:10px] group-hover:scale-y-[1.08]" style={{ background: swatch(s) }} />
                    <span className="mt-2 flex items-baseline justify-between gap-2">
                      <span className="min-w-0 truncate text-[0.9375rem] text-ivory group-hover:text-gold">{s.name}</span>
                      {s.count ? <span className="data text-[0.75rem] text-mist">{s.count}</span> : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-mist">No shade names for this color yet. Its stones are all together on one page.</p>
          )}

          <p className="mt-8 max-w-[60ch] text-[0.875rem] text-mist">Shade names describe the color. A name that recalls a place does not say where a stone is from.</p>

          {lab.length ? (
            <div className="mt-10 border-t border-hairline pt-6">
              <h3 className="font-display text-[1.5rem] text-ivory">Terms set by the labs</h3>
              <p className="mt-2 max-w-[60ch] text-[0.9375rem] text-mist">A stone carries one of these names only when its lab report states it.</p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {lab.map((s) => (
                  <li key={s.slug} className="flex gap-3">
                    <span aria-hidden className="facet mt-1 size-8 shrink-0 [--facet:6px]" style={{ background: swatch(s) }} />
                    <div>
                      <Link href={shadeHref(s.slug)} className="text-ivory hover:text-gold">
                        {s.name}
                      </Link>
                      {s.description ? <p className="mt-1 text-[0.875rem] text-mist">{s.description}</p> : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}
