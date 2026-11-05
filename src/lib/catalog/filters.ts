import type { Where } from 'payload'

import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { canonicalFamilySlug, SATURATIONS, TONES } from '@/domain/colors'

/**
 * Collection filters live in the URL (spec 7.3: shareable, URL-synced).
 * parseFilters() reads search params; toWhere() turns them into a Payload
 * query that is always combined with the public access rules.
 */

export const SORTS = {
  recommended: { label: 'Recommended', sort: ['-rankScore', '-createdAt'] },
  newest: { label: 'Newest', sort: ['-createdAt'] },
  'price-asc': { label: 'Price: low to high', sort: ['priceSortAsc', '-createdAt'] },
  'price-desc': { label: 'Price: high to low', sort: ['-priceSortDesc', '-createdAt'] },
  'carat-desc': { label: 'Carat: high to low', sort: ['-carats', '-createdAt'] },
  'carat-asc': { label: 'Carat: low to high', sort: ['carats', '-createdAt'] },
} as const
export type SortKey = keyof typeof SORTS

export const PAGE_SIZE = 24

export type CatalogFilters = {
  gem: string[]
  color: string[]
  shade: string[]
  tone: string[]
  saturation: string[]
  form: string[] // form values: faceted, cabochon…
  shape: string[]
  origin: string[]
  treatment: string[]
  nature: string[]
  shipsFrom: string[]
  seller: string | null // 'baltoro' | 'verified' | seller slug
  untreated: boolean
  certified: boolean
  verified: boolean // BALTORO Verified only
  availability: 'available' | 'all' | 'sold'
  ctMin: number | null
  ctMax: number | null
  priceMin: number | null // USD, major units
  priceMax: number | null
  q: string
  sort: SortKey
  view: 'gallery' | 'dealer'
  page: number
}

type Params = Record<string, string | string[] | undefined> | URLSearchParams

const SLUG = /^[a-z0-9-]{1,60}$/
const TONE_VALUES = new Set<string>(TONES.map((t) => t.value))
const SATURATION_VALUES = new Set<string>(SATURATIONS.map((s) => s.value))
const FORM_VALUES = new Set<string>(STONE_FORMS.map((f) => f.value))
const FORM_BY_SLUG = new Map<string, string>(STONE_FORMS.map((f) => [f.slug, f.value]))

function getAll(params: Params, key: string): string[] {
  const raw = params instanceof URLSearchParams ? params.getAll(key) : ([] as string[]).concat(params[key] ?? [])
  return raw
    .flatMap((v) => v.split(','))
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean)
}
const getOne = (params: Params, key: string) => getAll(params, key)[0] ?? ''

function num(v: string, max = 1e9): number | null {
  if (!v) return null
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 && n <= max ? n : null
}

const uniq = (a: string[]) => [...new Set(a)].slice(0, 20)

export function parseFilters(params: Params): CatalogFilters {
  const sort = getOne(params, 'sort') as SortKey
  const availability = getOne(params, 'availability')
  return {
    gem: uniq(getAll(params, 'gem').filter((s) => SLUG.test(s))),
    color: uniq(getAll(params, 'color').filter((s) => SLUG.test(s)).map(canonicalFamilySlug)),
    shade: uniq(getAll(params, 'shade').filter((s) => SLUG.test(s))),
    tone: uniq(getAll(params, 'tone').filter((s) => TONE_VALUES.has(s))),
    saturation: uniq(getAll(params, 'saturation').filter((s) => SATURATION_VALUES.has(s))),
    form: uniq(
      getAll(params, 'form')
        .map((s) => FORM_BY_SLUG.get(s) ?? s)
        .filter((s) => FORM_VALUES.has(s)),
    ),
    shape: uniq(getAll(params, 'shape').filter((s) => SLUG.test(s))),
    origin: uniq(getAll(params, 'origin').filter((s) => SLUG.test(s))),
    treatment: uniq(getAll(params, 'treatment').filter((s) => SLUG.test(s))),
    nature: uniq(getAll(params, 'nature').filter((s) => s === 'natural' || s === 'lab-created')),
    shipsFrom: uniq(getAll(params, 'from').filter((s) => /^[a-z -]{2,40}$/.test(s))),
    seller: (() => {
      const s = getOne(params, 'seller')
      return SLUG.test(s) ? s : null
    })(),
    untreated: getOne(params, 'untreated') === '1',
    certified: getOne(params, 'certified') === '1',
    verified: getOne(params, 'verified') === '1',
    availability: availability === 'all' || availability === 'sold' ? availability : 'available',
    ctMin: num(getOne(params, 'ct_min'), 100000),
    ctMax: num(getOne(params, 'ct_max'), 100000),
    priceMin: num(getOne(params, 'price_min')),
    priceMax: num(getOne(params, 'price_max')),
    q: getOne(params, 'q').slice(0, 80),
    sort: sort in SORTS ? sort : 'recommended',
    view: getOne(params, 'view') === 'dealer' ? 'dealer' : 'gallery',
    page: Math.min(Math.max(1, Math.floor(num(getOne(params, 'page'), 500) ?? 1)), 500),
  }
}

/** Filters a landing page fixes (e.g. /gems/aquamarine) and hides from the chips. */
export type FixedFilter = Partial<Pick<CatalogFilters, 'gem' | 'color' | 'form' | 'origin'>>

export function toWhere(f: CatalogFilters): Where {
  const and: Where[] = []
  const statuses =
    f.availability === 'sold' ? ['sold'] : f.availability === 'all' ? ['live', 'reserved', 'sold'] : ['live', 'reserved']
  and.push({ status: { in: statuses } })
  if (f.gem.length) and.push({ 'gemType.slug': { in: f.gem } })
  if (f.color.length) and.push({ 'family.slug': { in: f.color } })
  if (f.shade.length) and.push({ 'shade.slug': { in: f.shade } })
  if (f.tone.length) and.push({ tone: { in: f.tone } })
  if (f.saturation.length) and.push({ saturation: { in: f.saturation } })
  if (f.form.length) and.push({ form: { in: f.form } })
  if (f.shape.length) and.push({ 'shape.slug': { in: f.shape } })
  if (f.origin.length) and.push({ 'origin.slug': { in: f.origin } })
  if (f.treatment.length) and.push({ 'treatment.slug': { in: f.treatment } })
  if (f.untreated) and.push({ 'treatment.isNone': { equals: true } })
  if (f.nature.length) and.push({ nature: { in: f.nature } })
  if (f.certified) and.push({ lab: { exists: true } })
  if (f.verified) and.push({ 'inspection.verified': { equals: true } })
  if (f.shipsFrom.length) and.push({ 'shipsFrom.country': { in: f.shipsFrom.map(titleCase) } })
  if (f.seller === 'baltoro') and.push({ 'seller.isHouse': { equals: true } })
  else if (f.seller === 'verified')
    and.push({ 'seller.verified': { equals: true } }, { 'seller.isHouse': { not_equals: true } })
  else if (f.seller) and.push({ 'seller.slug': { equals: f.seller } })
  if (f.ctMin !== null) and.push({ carats: { greater_than_equal: f.ctMin } })
  if (f.ctMax !== null) and.push({ carats: { less_than_equal: f.ctMax } })
  if (f.priceMin !== null) and.push({ priceUsd: { greater_than_equal: Math.round(f.priceMin * 100) } })
  if (f.priceMax !== null) and.push({ priceUsd: { less_than_equal: Math.round(f.priceMax * 100) } })
  if (f.q) {
    and.push({
      or: [
        { title: { like: f.q } },
        { sku: { like: f.q } },
        { variety: { like: f.q } },
        { colorName: { like: f.q } },
        { 'gemType.name': { like: f.q } },
        { 'origin.name': { like: f.q } },
        { 'seller.shopName': { like: f.q } },
      ],
    })
  }
  return { and }
}

function titleCase(s: string) {
  return s.replace(/\b[a-z]/g, (c) => c.toUpperCase())
}

/** Builds a collection URL for links, chips and "load more". Omits defaults. */
export function toQueryString(f: CatalogFilters, overrides: Partial<CatalogFilters> = {}, fixed: FixedFilter = {}) {
  const v = { ...f, ...overrides }
  const p = new URLSearchParams()
  const list = (key: string, values: string[], fixedValues?: string[]) => {
    const rest = values.filter((x) => !fixedValues?.includes(x))
    if (rest.length) p.set(key, rest.join(','))
  }
  list('gem', v.gem, fixed.gem)
  list('color', v.color, fixed.color)
  list('shade', v.shade)
  list('tone', v.tone)
  list('saturation', v.saturation)
  list(
    'form',
    v.form.map((x) => STONE_FORMS.find((s) => s.value === x)?.slug ?? x),
    fixed.form?.map((x) => STONE_FORMS.find((s) => s.value === x)?.slug ?? x),
  )
  list('shape', v.shape)
  list('origin', v.origin, fixed.origin)
  list('treatment', v.treatment)
  list('nature', v.nature)
  list('from', v.shipsFrom)
  if (v.seller) p.set('seller', v.seller)
  if (v.untreated) p.set('untreated', '1')
  if (v.certified) p.set('certified', '1')
  if (v.verified) p.set('verified', '1')
  if (v.availability !== 'available') p.set('availability', v.availability)
  if (v.ctMin !== null) p.set('ct_min', String(v.ctMin))
  if (v.ctMax !== null) p.set('ct_max', String(v.ctMax))
  if (v.priceMin !== null) p.set('price_min', String(v.priceMin))
  if (v.priceMax !== null) p.set('price_max', String(v.priceMax))
  if (v.q) p.set('q', v.q)
  if (v.sort !== 'recommended') p.set('sort', v.sort)
  if (v.view !== 'gallery') p.set('view', v.view)
  if (v.page > 1) p.set('page', String(v.page))
  const s = p.toString()
  return s ? `?${s}` : ''
}

/** True when any user-chosen filter is active (beyond sort, view and page). */
export function hasActiveFilters(f: CatalogFilters, fixed: FixedFilter = {}) {
  return toQueryString({ ...f, sort: 'recommended', view: 'gallery', page: 1 }, {}, fixed) !== ''
}
