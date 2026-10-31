import { parseFilters, toQueryString } from './filters'

/**
 * Listing pages (collection, gem, color, form, origin) keep their filters in the URL query,
 * which Next.js can never cache. The proxy (src/proxy.ts) turns the query into part of the
 * path instead: /gems/ruby?sort=newest → /l/gem/ruby/sort%3Dnewest. Each filter combination
 * is then a page that is built once and served from the cache (Update 02+03 A1). The visible
 * address does not change. Pure code: it also runs in the proxy.
 */

export const LISTING_KINDS = ['collection', 'gem', 'color', 'form', 'origin'] as const
export type ListingKind = (typeof LISTING_KINDS)[number]

const BY_FIRST_SEGMENT: Record<string, ListingKind> = { gems: 'gem', color: 'color', form: 'form', origin: 'origin' }
const KEY = /^[a-z0-9-]{1,60}$/

/** The internal cacheable path for a public listing address, or null when it isn't one. */
export function listingRewritePath(pathname: string, search: URLSearchParams): string | null {
  const parts = pathname.split('/').filter(Boolean)
  let kind: ListingKind | undefined
  let key = 'all'
  if (parts.length === 1 && parts[0] === 'collection') kind = 'collection'
  else if (parts.length === 2 && KEY.test(parts[1])) {
    kind = BY_FIRST_SEGMENT[parts[0]]
    key = parts[1]
  }
  if (!kind) return null
  // Normalized: unknown parameters (utm_…) dropped, a fixed order, defaults left out,
  // so equal filters always share one cached page
  const query = toQueryString(parseFilters(search)).slice(1)
  return `/l/${kind}/${key}/${query ? encodeURIComponent(query) : '-'}`
}

/** Reads the filters back from the path segment ("-" means none). */
export function listingQueryParams(segment: string): URLSearchParams {
  if (segment === '-') return new URLSearchParams()
  // Next.js normally hands over the segment already decoded; decode once more if it did not
  const raw = !segment.includes('=') && segment.includes('%') ? decodeURIComponent(segment) : segment
  return new URLSearchParams(raw)
}
