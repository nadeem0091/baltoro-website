import 'server-only'

import type { Payload } from 'payload'

import { isSellerUser, isStaffUser } from '@/access'
import { roundCoord, validLat, validLng } from '@/domain/geo'
import type { Origin, User } from '@/payload-types'

import { MarketplaceError } from './sellers'

const slugify = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const norm = (s: string) => slugify(s).replace(/-/g, ' ')
const clean = (s?: string | null) => (s ?? '').trim().replace(/\s+/g, ' ')
const parentId = (o: Pick<Origin, 'parent'>) => (typeof o.parent === 'object' ? o.parent?.id : o.parent) ?? null

type Row = Pick<Origin, 'id' | 'name' | 'slug' | 'aliases' | 'status' | 'kind' | 'parent'>

/**
 * A seller adds a place that is not in the list (Update 02+03 D): name, country, region and,
 * if they like, a rough position. Missing levels are created too. Everything new is hidden
 * ("pending") until the Owner approves it, fixes the spelling or merges it with an existing one.
 */
export async function suggestOrigin(
  payload: Payload,
  input: { user: User; name: string; country: string; region?: string; lat?: number | null; lng?: number | null },
): Promise<{ result: 'created' | 'exists'; id: number; label: string }> {
  const { user } = input
  if (!isSellerUser(user as never) && !isStaffUser(user as never)) throw new MarketplaceError('Only sellers can add a place.')
  const name = clean(input.name)
  const country = clean(input.country)
  const region = clean(input.region)
  for (const [v, max] of [[name, 80], [country, 60], [region, 80]] as const) {
    if (v.length > max) throw new MarketplaceError('That name is too long.')
  }
  if (name.length < 2 || !slugify(name)) throw new MarketplaceError('Enter the name of the place (2 to 80 characters).')
  if (country.length < 2 || !slugify(country)) throw new MarketplaceError('Enter the country.')
  const hasPoint = validLat(input.lat) && validLng(input.lng)

  const all = await payload.find({
    collection: 'origins',
    limit: 5000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
    select: { name: true, slug: true, aliases: true, status: true, kind: true, parent: true },
  })
  const rows = all.docs as Row[]
  const slugs = new Set(rows.map((r) => r.slug))
  const matches = (r: Row, v: string) => norm(r.name) === norm(v) || (r.aliases ?? []).some((a) => norm(a) === norm(v))
  const freeSlug = (base: string) => {
    let slug = slugify(base)
    for (let i = 2; slugs.has(slug); i++) slug = `${slugify(base)}-${i}`
    slugs.add(slug)
    return slug
  }
  const create = async (data: { name: string; kind: Origin['kind']; parent: number | null; lat?: number; lng?: number }) => {
    const doc = await payload.create({
      collection: 'origins',
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: {
        name: data.name,
        slug: freeSlug(data.name),
        kind: data.kind,
        parent: data.parent ?? undefined,
        country,
        status: 'pending',
        suggestedBy: user.id,
        lat: data.lat,
        lng: data.lng,
        order: 500,
      } as never,
    })
    rows.push({ id: doc.id, name: doc.name, slug: doc.slug, aliases: [], status: 'pending', kind: data.kind, parent: data.parent })
    return doc.id
  }

  // Country, then region under it, then the place itself
  const countryRow = rows.find((r) => r.kind === 'country' && matches(r, country))
  const countryId = countryRow?.id ?? (await create({ name: country, kind: 'country', parent: null }))
  let parent = countryId
  if (region && norm(region) !== norm(country)) {
    const regionRow = rows.find((r) => r.kind === 'region' && parentId(r) === countryId && matches(r, region))
    parent = regionRow?.id ?? (await create({ name: region, kind: 'region', parent: countryId }))
  }
  if (norm(name) === norm(region) || norm(name) === norm(country)) {
    const same = rows.find((r) => r.id === parent)!
    return { result: 'exists', id: same.id, label: same.name }
  }
  const existing = rows.find((r) => parentId(r) === parent && matches(r, name))
  if (existing) return { result: 'exists', id: existing.id, label: existing.name }
  const id = await create({
    name,
    kind: 'locality',
    parent,
    ...(hasPoint ? { lat: roundCoord(input.lat as number), lng: roundCoord(input.lng as number) } : {}),
  })
  return { result: 'created', id, label: name }
}
