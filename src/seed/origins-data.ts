import type { Payload } from 'payload'

/**
 * The origins tree the site starts with (Update 02+03 D): Pakistan → Gilgit-Baltistan → the
 * six localities named in spec section 2. Coordinates are approximate area centers from the
 * Wikipedia articles below, rounded to 0.1° (about 10 km). They are places, never mine points.
 * The "x/y" values keep each marker exactly where it sits on the hand-drawn home-page map.
 */
type SeedOrigin = {
  slug: string
  name: string
  kind: 'country' | 'region' | 'locality'
  parent?: string
  lat: number
  lng: number
  aliases?: string[]
  /** Gem slugs, only where spec section 2 states it for this place */
  gems?: string[]
  x?: number
  y?: number
  sources: string[]
}

export const ORIGIN_TREE: SeedOrigin[] = [
  { slug: 'pakistan', name: 'Pakistan', kind: 'country', lat: 30, lng: 70, sources: ['https://en.wikipedia.org/wiki/Geography_of_Pakistan'] },
  {
    slug: 'gilgit-baltistan',
    name: 'Gilgit-Baltistan',
    kind: 'region',
    parent: 'pakistan',
    lat: 35.4,
    lng: 75.9,
    aliases: ['Northern Areas', 'GB'],
    sources: ['https://en.wikipedia.org/wiki/Gilgit-Baltistan'],
  },
  {
    slug: 'hunza',
    name: 'Hunza',
    kind: 'locality',
    parent: 'gilgit-baltistan',
    lat: 36.3,
    lng: 74.7,
    aliases: ['Hunza Valley', 'Karimabad'],
    gems: ['ruby', 'spinel'],
    x: 30,
    y: 24,
    sources: ['https://en.wikipedia.org/wiki/Hunza_Valley'],
  },
  {
    slug: 'nagar',
    name: 'Nagar',
    kind: 'locality',
    parent: 'gilgit-baltistan',
    lat: 36.3,
    lng: 74.6,
    aliases: ['Nagar Valley', 'Nagir'],
    x: 35,
    y: 31,
    sources: ['https://en.wikipedia.org/wiki/Nagar_Valley'],
  },
  {
    slug: 'haramosh',
    name: 'Haramosh',
    kind: 'locality',
    parent: 'gilgit-baltistan',
    lat: 35.8,
    lng: 74.9,
    x: 42,
    y: 47,
    sources: ['https://en.wikipedia.org/wiki/Haramosh_Peak'],
  },
  {
    slug: 'shigar-valley',
    name: 'Shigar Valley',
    kind: 'locality',
    parent: 'gilgit-baltistan',
    lat: 35.4,
    lng: 75.7,
    aliases: ['Shigar', 'Shiger'],
    x: 60,
    y: 50,
    sources: ['https://en.wikipedia.org/wiki/Shigar_Valley'],
  },
  {
    slug: 'braldu',
    name: 'Braldu',
    kind: 'locality',
    parent: 'gilgit-baltistan',
    lat: 35.7,
    lng: 75.8,
    aliases: ['Braldu Valley', 'Braldo'],
    x: 67,
    y: 42,
    sources: ['https://en.wikipedia.org/wiki/Braldu_River'],
  },
  {
    slug: 'skardu',
    name: 'Skardu',
    kind: 'locality',
    parent: 'gilgit-baltistan',
    lat: 35.3,
    lng: 75.6,
    aliases: ['Skardo'],
    x: 57,
    y: 62,
    sources: ['https://en.wikipedia.org/wiki/Skardu'],
  },
]

/**
 * Adds the tree and fills in what is missing on existing origins (same slugs, so /origin/…
 * addresses stay). Anything the Owner has already set (coordinates, aliases, gems, a parent)
 * is left alone. Returns before/after counts for the report.
 */
export async function ensureOriginTree(payload: Payload, opts: { dryRun?: boolean } = {}) {
  const context = { disableRevalidate: true }
  const list = { limit: 5000, pagination: false, depth: 0, overrideAccess: true } as const
  const before = (await payload.find({ collection: 'origins', ...list })).docs
  const bySlug = new Map(before.map((o) => [o.slug as string, o]))
  const gemIds = new Map((await payload.find({ collection: 'gem-types', ...list, select: { slug: true } })).docs.map((g) => [g.slug as string, g.id]))
  const report = { created: [] as string[], updated: [] as string[], unchanged: [] as string[] }

  for (const [i, o] of ORIGIN_TREE.entries()) {
    const existing = bySlug.get(o.slug)
    const parent = o.parent ? bySlug.get(o.parent)?.id : undefined
    const gems = (o.gems ?? []).map((g) => gemIds.get(g)).filter((v): v is number => typeof v === 'number')
    if (!existing) {
      report.created.push(o.slug)
      if (opts.dryRun) continue
      const doc = await payload.create({
        collection: 'origins',
        overrideAccess: true,
        context,
        data: {
          name: o.name,
          slug: o.slug,
          kind: o.kind,
          parent,
          lat: o.lat,
          lng: o.lng,
          aliases: o.aliases ?? [],
          gems,
          country: 'Pakistan',
          mapPosition: o.x != null ? { x: o.x, y: o.y } : undefined,
          sources: o.sources,
          status: 'approved',
          order: (i + 1) * 10,
        } as never,
      })
      bySlug.set(o.slug, doc)
      continue
    }
    const patch: Record<string, unknown> = {}
    if (existing.kind !== o.kind && !existing.parent) patch.kind = o.kind
    if (!existing.parent && parent) patch.parent = parent
    if (existing.lat == null || existing.lng == null) Object.assign(patch, { lat: o.lat, lng: o.lng })
    if (!existing.aliases?.length && o.aliases?.length) patch.aliases = o.aliases
    if (!existing.gems?.length && gems.length) patch.gems = gems
    if (!existing.sources?.length) patch.sources = o.sources
    if (!existing.status) patch.status = 'approved'
    if (Object.keys(patch).length) {
      report.updated.push(`${o.slug} (${Object.keys(patch).join(', ')})`)
      if (!opts.dryRun) {
        const doc = await payload.update({ collection: 'origins', id: existing.id, data: patch as never, overrideAccess: true, context })
        bySlug.set(o.slug, doc)
      }
    } else report.unchanged.push(o.slug)
  }
  return { before: before.length, report }
}
