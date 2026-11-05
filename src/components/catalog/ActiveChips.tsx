import Link from 'next/link'

import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { Icon } from '@/components/ui/Icon'
import { SATURATIONS, TONES } from '@/domain/colors'
import { hasActiveFilters, toQueryString, type CatalogFilters, type FixedFilter } from '@/lib/catalog/filters'
import type { FacetOptions } from '@/lib/catalog/queries'

type Chip = { label: string; change: Partial<CatalogFilters> }

/** Removable chips for every active filter, as plain links (work without JavaScript). */
export function ActiveChips({
  filters: f,
  fixed,
  options,
  basePath,
}: {
  filters: CatalogFilters
  fixed: FixedFilter
  options: FacetOptions
  basePath: string
}) {
  const name = (list: { slug: string; name: string }[], slug: string) => list.find((x) => x.slug === slug)?.name ?? slug
  const without = (key: keyof CatalogFilters, value: string) => ({
    [key]: (f[key] as string[]).filter((v) => v !== value),
  })
  const chips: Chip[] = []
  for (const g of f.gem) if (!fixed.gem?.includes(g)) chips.push({ label: name(options.gems, g), change: without('gem', g) })
  for (const c of f.color)
    if (!fixed.color?.includes(c)) chips.push({ label: name(options.colors, c), change: without('color', c) })
  for (const s of f.shade) chips.push({ label: name(options.shades, s), change: without('shade', s) })
  for (const t of f.tone) chips.push({ label: `${TONES.find((x) => x.value === t)?.label ?? t} tone`, change: without('tone', t) })
  for (const s of f.saturation)
    chips.push({ label: `${SATURATIONS.find((x) => x.value === s)?.label ?? s} saturation`, change: without('saturation', s) })
  for (const x of f.form)
    if (!fixed.form?.includes(x))
      chips.push({ label: STONE_FORMS.find((s) => s.value === x)?.plural ?? x, change: without('form', x) })
  for (const s of f.shape) chips.push({ label: name(options.shapes, s), change: without('shape', s) })
  for (const o of f.origin)
    if (!fixed.origin?.includes(o)) chips.push({ label: name(options.origins, o), change: without('origin', o) })
  for (const t of f.treatment) chips.push({ label: name(options.treatments, t), change: without('treatment', t) })
  for (const n of f.nature) chips.push({ label: n === 'natural' ? 'Natural only' : 'Lab-created', change: without('nature', n) })
  for (const c of f.shipsFrom) chips.push({ label: `Ships from ${c.replace(/\b[a-z]/g, (m) => m.toUpperCase())}`, change: without('shipsFrom', c) })
  if (f.untreated) chips.push({ label: 'Untreated only', change: { untreated: false } })
  if (f.certified) chips.push({ label: 'Lab certificate', change: { certified: false } })
  if (f.verified) chips.push({ label: 'BALTORO Verified', change: { verified: false } })
  if (f.seller)
    chips.push({
      label:
        f.seller === 'baltoro' ? 'Sold by BALTORO' : f.seller === 'verified' ? 'Verified sellers' : name(options.sellers, f.seller),
      change: { seller: null },
    })
  if (f.ctMin !== null || f.ctMax !== null)
    chips.push({ label: `${f.ctMin ?? 0}–${f.ctMax ?? '∞'} ct`, change: { ctMin: null, ctMax: null } })
  if (f.priceMin !== null || f.priceMax !== null)
    chips.push({ label: `$${f.priceMin ?? 0}–${f.priceMax ?? '∞'}`, change: { priceMin: null, priceMax: null } })
  if (f.availability !== 'available')
    chips.push({ label: f.availability === 'sold' ? 'Sold only' : 'Including sold', change: { availability: 'available' } })
  if (f.q) chips.push({ label: `“${f.q}”`, change: { q: '' } })

  if (!chips.length) return null
  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((c) => (
        <li key={c.label}>
          <Link
            scroll={false}
            href={basePath + toQueryString(f, { ...c.change, page: 1 }, fixed)}
            className="inline-flex h-9 items-center gap-2 border border-graphite bg-basalt ps-3 pe-2 text-[0.8125rem] text-ivory transition-colors hover:border-gold"
          >
            {c.label}
            <Icon name="close" size={14} className="text-mist" />
            <span className="sr-only">Remove filter</span>
          </Link>
        </li>
      ))}
      {hasActiveFilters(f, fixed) ? (
        <li>
          <Link
            scroll={false}
            href={basePath + toQueryString({ ...f, ...CLEARED }, {}, fixed)}
            className="ms-1 text-[0.8125rem] text-glacier underline-offset-4 hover:underline"
          >
            Clear all
          </Link>
        </li>
      ) : null}
    </ul>
  )
}

const CLEARED: Partial<CatalogFilters> = {
  gem: [],
  color: [],
  form: [],
  shape: [],
  origin: [],
  treatment: [],
  nature: [],
  shipsFrom: [],
  seller: null,
  untreated: false,
  certified: false,
  verified: false,
  availability: 'available',
  ctMin: null,
  ctMax: null,
  priceMin: null,
  priceMax: null,
  q: '',
  page: 1,
}
