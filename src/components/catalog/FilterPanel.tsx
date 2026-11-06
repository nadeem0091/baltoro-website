'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { SPRITE, SpriteIcon } from '@/components/brand/Sprite'
import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { SATURATIONS, TONES } from '@/domain/colors'
import type { CatalogFilters } from '@/lib/catalog/filters'
import type { FacetOptions } from '@/lib/catalog/queries'
import { cn } from '@/utilities/ui'

import { useCatalog } from './CatalogProvider'

type ListKey =
  | 'gem'
  | 'color'
  | 'shade'
  | 'tone'
  | 'saturation'
  | 'form'
  | 'shape'
  | 'origin'
  | 'treatment'
  | 'nature'
  | 'shipsFrom'

function Section({
  title,
  children,
  open = true,
}: {
  title: string
  children: ReactNode
  open?: boolean
}) {
  return (
    <details open={open} className="group border-b border-hairline py-5">
      <summary className="flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
        <span className="label text-ivory/90">{title}</span>
        <span
          aria-hidden
          className="text-mist transition-transform duration-500 ease-gem group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  )
}

function Check({
  checked,
  onChange,
  children,
  count,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  children: ReactNode
  /** Stones on sale with this option; at zero the option is disabled unless already chosen (E6) */
  count?: number
}) {
  const off = count === 0 && !checked
  return (
    <label className={cn('check-row', off && 'cursor-default opacity-40')}>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        disabled={off}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span aria-hidden className="check-box">
        <SpriteIcon id={SPRITE.check} viewBox="0 0 12 12" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
      {count !== undefined ? (
        <span className="data text-[0.75rem] text-mist-dim">{count}</span>
      ) : null}
    </label>
  )
}

/** A color or shade checkbox: the name is always there, never color alone (Update 02+03 C). */
function ColorCheck({
  color,
  checked,
  onChange,
}: {
  color: { name: string; hex: string; hex2: string | null; count: number }
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <Check checked={checked} onChange={onChange}>
      <span
        aria-hidden
        className="size-3.5 shrink-0 border border-white/15"
        style={{
          background: color.hex2
            ? `linear-gradient(135deg, ${color.hex}, ${color.hex2})`
            : color.hex,
        }}
      />
      <span className="min-w-0 flex-1 truncate">{color.name}</span>
      <span className="data text-[0.75rem] text-mist-dim">{color.count}</span>
    </Check>
  )
}

/** A gem or type checkbox: swatch, name and how many stones it has. */
function GemCheck({
  gem,
  checked,
  onChange,
}: {
  gem: FacetOptions['gems'][number]
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <Check checked={checked} onChange={onChange}>
      <span aria-hidden className="size-2 shrink-0 rotate-45" style={{ background: gem.color }} />
      <span className="min-w-0 flex-1 truncate">{gem.name}</span>
      <span className="data text-[0.75rem] text-mist-dim">{gem.count}</span>
    </Check>
  )
}

/** Min–max number pair that applies after the visitor pauses typing. */
function Range({
  label,
  unit,
  min,
  max,
  onChange,
  step,
}: {
  label: string
  unit: string
  min: number | null
  max: number | null
  onChange: (min: number | null, max: number | null) => void
  step: string
}) {
  const id = useId()
  const [lo, setLo] = useState(min?.toString() ?? '')
  const [hi, setHi] = useState(max?.toString() ?? '')
  const [synced, setSynced] = useState({ min, max })
  if (synced.min !== min || synced.max !== max) {
    setSynced({ min, max })
    setLo(min?.toString() ?? '')
    setHi(max?.toString() ?? '')
  }
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const schedule = (nextLo: string, nextHi: string) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const a = nextLo === '' ? null : Number(nextLo)
      const b = nextHi === '' ? null : Number(nextHi)
      if ((a === null || Number.isFinite(a)) && (b === null || Number.isFinite(b))) onChange(a, b)
    }, 600)
  }
  const input =
    'h-11 w-full min-w-0 border border-graphite bg-basalt px-3 data text-[0.875rem] text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none'

  return (
    <fieldset className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <legend className="sr-only">{label}</legend>
      <label htmlFor={`${id}-min`} className="sr-only">
        Minimum {unit}
      </label>
      <input
        id={`${id}-min`}
        inputMode="decimal"
        type="number"
        min="0"
        step={step}
        placeholder={`Min ${unit}`}
        value={lo}
        onChange={(e) => {
          setLo(e.target.value)
          schedule(e.target.value, hi)
        }}
        className={input}
      />
      <span aria-hidden className="text-mist-dim">
        –
      </span>
      <label htmlFor={`${id}-max`} className="sr-only">
        Maximum {unit}
      </label>
      <input
        id={`${id}-max`}
        inputMode="decimal"
        type="number"
        min="0"
        step={step}
        placeholder={`Max ${unit}`}
        value={hi}
        onChange={(e) => {
          setHi(e.target.value)
          schedule(lo, e.target.value)
        }}
        className={input}
      />
    </fieldset>
  )
}

export function FilterPanel({ options, className }: { options: FacetOptions; className?: string }) {
  const { filters, fixed, update } = useCatalog()

  const toggle = (key: ListKey, value: string, on: boolean) => {
    const current = filters[key] as string[]
    update({
      [key]: on ? [...current, value] : current.filter((v) => v !== value),
    } as Partial<CatalogFilters>)
  }
  const has = (key: ListKey, value: string) => (filters[key] as string[]).includes(value)
  // Types (with live stones) directly beneath a gem, from the facet data
  const typesOf = (slug: string | undefined) =>
    slug ? options.gems.filter((g) => g.parent === slug) : []

  return (
    <div className={className}>
      {!fixed.gem ? (
        <Section title="Gem">
          <div className="grid gap-0.5">
            {options.gems
              .filter((g) => g.menuGem)
              .map((g) => {
                const types = typesOf(g.slug)
                const open = has('gem', g.slug) || types.some((t) => has('gem', t.slug))
                return (
                  <div key={g.slug}>
                    <GemCheck
                      gem={g}
                      checked={has('gem', g.slug)}
                      onChange={(on) => toggle('gem', g.slug, on)}
                    />
                    {/* Its types appear once the gem is chosen (Update 02+03 B3) */}
                    {open && types.length ? (
                      <div
                        className="ms-7 grid gap-0.5 border-s border-hairline ps-3"
                        role="group"
                        aria-label={`${g.name} types`}
                      >
                        {types.map((t) => (
                          <GemCheck
                            key={t.slug}
                            gem={t}
                            checked={has('gem', t.slug)}
                            onChange={(on) => toggle('gem', t.slug, on)}
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>
                )
              })}
          </div>
        </Section>
      ) : typesOf(fixed.gem[0]).length ? (
        <Section title="Type">
          <div className="grid gap-0.5">
            {typesOf(fixed.gem[0]).map((t) => (
              <GemCheck
                key={t.slug}
                gem={t}
                checked={has('gem', t.slug)}
                onChange={(on) => toggle('gem', t.slug, on)}
              />
            ))}
          </div>
        </Section>
      ) : null}

      {!fixed.color ? (
        <Section title="Color">
          <div className="grid gap-0.5">
            {options.colors
              .filter((c) => c.count > 0 || has('color', c.slug))
              .map((c) => {
                const shades = options.shades.filter((s) => s.family === c.slug)
                return (
                  <div key={c.slug}>
                    <ColorCheck
                      color={c}
                      checked={has('color', c.slug)}
                      onChange={(on) => toggle('color', c.slug, on)}
                    />
                    {has('color', c.slug) && shades.length ? (
                      <div
                        className="ms-7 grid gap-0.5 border-s border-hairline ps-3"
                        role="group"
                        aria-label={`${c.name} shades`}
                      >
                        {shades.map((s) => (
                          <ColorCheck
                            key={s.slug}
                            color={s}
                            checked={has('shade', s.slug)}
                            onChange={(on) => toggle('shade', s.slug, on)}
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>
                )
              })}
          </div>
        </Section>
      ) : options.shades.some((s) => s.family === fixed.color?.[0]) ? (
        <Section title="Shade">
          <div className="grid gap-0.5">
            {options.shades
              .filter((s) => s.family === fixed.color?.[0])
              .map((s) => (
                <ColorCheck
                  key={s.slug}
                  color={s}
                  checked={has('shade', s.slug)}
                  onChange={(on) => toggle('shade', s.slug, on)}
                />
              ))}
          </div>
        </Section>
      ) : null}

      <Section title="Tone">
        <div className="grid gap-0.5">
          {TONES.map((t) => (
            <Check
              key={t.value}
              checked={has('tone', t.value)}
              onChange={(on) => toggle('tone', t.value, on)}
            >
              {t.label}
            </Check>
          ))}
        </div>
      </Section>

      <Section title="Saturation">
        <div className="grid gap-0.5">
          {SATURATIONS.map((s) => (
            <Check
              key={s.value}
              checked={has('saturation', s.value)}
              onChange={(on) => toggle('saturation', s.value, on)}
            >
              {s.label}
            </Check>
          ))}
        </div>
      </Section>

      {!fixed.form ? (
        <Section title="Form">
          <div className="grid gap-0.5">
            {STONE_FORMS.map((f) => (
              <Check
                key={f.value}
                checked={has('form', f.value)}
                onChange={(on) => toggle('form', f.value, on)}
              >
                {f.plural}
              </Check>
            ))}
          </div>
        </Section>
      ) : null}

      <Section title="Carat weight">
        <Range
          label="Carat weight"
          unit="ct"
          step="0.01"
          min={filters.ctMin}
          max={filters.ctMax}
          onChange={(ctMin, ctMax) => update({ ctMin, ctMax })}
        />
      </Section>

      <Section title="Price (USD)">
        <Range
          label="Price in US dollars"
          unit="$"
          step="1"
          min={filters.priceMin}
          max={filters.priceMax}
          onChange={(priceMin, priceMax) => update({ priceMin, priceMax })}
        />
      </Section>

      <Section title="Treatment">
        <div className="grid gap-0.5">
          <Check checked={filters.untreated} onChange={(untreated) => update({ untreated })}>
            Untreated only
          </Check>
          {options.treatments
            .filter((t) => !t.isNone)
            .map((t) => (
              <Check
                key={t.slug}
                checked={has('treatment', t.slug)}
                onChange={(on) => toggle('treatment', t.slug, on)}
                count={t.count}
              >
                {t.name}
              </Check>
            ))}
        </div>
      </Section>

      <Section title="Trust" open>
        <div className="grid gap-0.5">
          <Check checked={filters.certified} onChange={(certified) => update({ certified })}>
            Lab certificate
          </Check>
          <Check checked={filters.verified} onChange={(verified) => update({ verified })}>
            BALTORO Verified only
          </Check>
          <Check
            checked={filters.nature.includes('natural') && filters.nature.length === 1}
            onChange={(on) => update({ nature: on ? ['natural'] : [] })}
          >
            Natural only
          </Check>
        </div>
      </Section>

      <Section title="Seller" open={Boolean(filters.seller)}>
        <div className="grid gap-0.5">
          {[
            { value: null, label: 'All sellers' },
            { value: 'baltoro', label: 'BALTORO' },
            { value: 'verified', label: 'Verified sellers' },
            ...options.sellers.map((s) => ({ value: s.slug, label: s.name })),
          ].map((o) => (
            <label
              key={o.value ?? 'all'}
              className="flex min-h-9 cursor-pointer items-center gap-3 text-[0.9375rem] text-mist hover:text-ivory has-[:checked]:text-ivory"
            >
              <input
                type="radio"
                name="seller"
                className="peer sr-only"
                checked={filters.seller === o.value}
                onChange={() => update({ seller: o.value })}
              />
              <span
                aria-hidden
                className="size-3 shrink-0 rotate-45 border border-mist/60 transition-colors peer-checked:border-gold peer-checked:bg-gold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-glacier"
              />
              {o.label}
            </label>
          ))}
        </div>
      </Section>

      {!fixed.origin && options.origins.length ? (
        <Section title="Origin" open={filters.origin.length > 0}>
          <div className="grid gap-0.5">
            {options.origins
              .filter((o) => o.count > 0 || has('origin', o.slug))
              .map((o) => (
                <Check
                  key={o.slug}
                  checked={has('origin', o.slug)}
                  onChange={(on) => toggle('origin', o.slug, on)}
                  count={o.count}
                >
                  {o.name}
                </Check>
              ))}
          </div>
        </Section>
      ) : null}

      <Section title="Shape" open={filters.shape.length > 0}>
        <div className="grid grid-cols-2 gap-x-3 gap-0.5">
          {options.shapes.map((s) => (
            <Check
              key={s.slug}
              checked={has('shape', s.slug)}
              onChange={(on) => toggle('shape', s.slug, on)}
              count={s.count}
            >
              {s.name}
            </Check>
          ))}
        </div>
      </Section>

      {options.countries.length > 1 ? (
        <Section title="Ships from" open={filters.shipsFrom.length > 0}>
          <div className="grid gap-0.5">
            {options.countries.map((c) => {
              const v = c.toLowerCase()
              return (
                <Check
                  key={c}
                  checked={has('shipsFrom', v)}
                  onChange={(on) => toggle('shipsFrom', v, on)}
                >
                  {c}
                </Check>
              )
            })}
          </div>
        </Section>
      ) : null}

      <Section title="Availability" open={filters.availability !== 'available'}>
        <div className="grid gap-0.5">
          {(
            [
              ['available', 'Available now'],
              ['all', 'Include sold stones'],
              ['sold', 'Sold stones only'],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-9 cursor-pointer items-center gap-3 text-[0.9375rem] text-mist hover:text-ivory has-[:checked]:text-ivory"
            >
              <input
                type="radio"
                name="availability"
                className="peer sr-only"
                checked={filters.availability === value}
                onChange={() => update({ availability: value })}
              />
              <span
                aria-hidden
                className="size-3 shrink-0 rotate-45 border border-mist/60 peer-checked:border-gold peer-checked:bg-gold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-glacier"
              />
              {label}
            </label>
          ))}
        </div>
      </Section>
    </div>
  )
}
