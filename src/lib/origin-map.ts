import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import frame from '@/components/maps/world-frame.json'
import { gbPosition, project, validLat, validLng } from '@/domain/geo'
import type { MapPoint, OriginKind, OriginListNode, OriginMapData } from '@/lib/origin-view'

const PUBLIC_AVAILABLE = { status: { in: ['live', 'reserved'] } }
const rel = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number }).id : (v as number | null | undefined)) ?? null

/**
 * Every approved origin with its map position, live stone count and the gems found there
 * (from research, plus the gems of stones on sale from it). Read as the public would see it.
 */
export const getOriginMap = unstable_cache(
  async (): Promise<OriginMapData> => {
    const payload = await getPayload({ config: configPromise })
    const [origins, stones, gems, guides] = await Promise.all([
      payload.find({
        collection: 'origins',
        overrideAccess: false,
        depth: 0,
        limit: 5000,
        pagination: false,
        sort: 'order',
        select: { name: true, slug: true, kind: true, parent: true, lat: true, lng: true, country: true, region: true, gems: true, mapPosition: true },
      }),
      payload.find({
        collection: 'stones',
        overrideAccess: false,
        depth: 0,
        limit: 20000,
        pagination: false,
        where: PUBLIC_AVAILABLE,
        select: { origin: true, gemType: true },
      }),
      payload.find({
        collection: 'gem-types',
        overrideAccess: false,
        depth: 0,
        limit: 5000,
        pagination: false,
        select: { name: true, slug: true },
      }),
      // Published Gem Guides: their locality rows feed "All known places" (Update 02+03 F1)
      payload.find({
        collection: 'gem-guides',
        overrideAccess: false,
        depth: 0,
        limit: 1000,
        pagination: false,
        select: { gem: true, localities: true },
      }),
    ])
    const guideGems = new Map<number, Set<number>>()
    for (const g of guides.docs) {
      const gem = rel(g.gem)
      if (!gem) continue
      for (const l of g.localities ?? []) {
        const o = rel(l.origin)
        if (o) guideGems.set(o, (guideGems.get(o) ?? new Set()).add(gem))
      }
    }
    const gemById = new Map(gems.docs.map((g) => [g.id, { name: g.name, slug: g.slug as string }]))
    const ids = new Set(origins.docs.map((o) => o.id))

    const count = new Map<number, number>()
    const stoneGems = new Map<number, Set<number>>()
    for (const s of stones.docs) {
      const o = rel(s.origin)
      if (!o || !ids.has(o)) continue // "Origin unknown" or a place not yet approved: never mapped
      count.set(o, (count.get(o) ?? 0) + 1)
      const g = rel(s.gemType)
      if (g) stoneGems.set(o, (stoneGems.get(o) ?? new Set()).add(g))
    }

    // Children by parent, ignoring parents the public cannot see
    const kids = new Map<number | null, typeof origins.docs>()
    for (const o of origins.docs) {
      const p = rel(o.parent)
      const key = p && ids.has(p) ? p : null
      kids.set(key, [...(kids.get(key) ?? []), o])
    }
    const hasCoords = (o: (typeof origins.docs)[number]) => validLat(o.lat) && validLng(o.lng)
    const mappedBelow = (id: number): boolean => (kids.get(id) ?? []).some((c) => hasCoords(c) || mappedBelow(c.id))

    const points: MapPoint[] = []
    for (const o of origins.docs) {
      if (!hasCoords(o)) continue
      const own = count.get(o.id) ?? 0
      // A country or region is drawn only when it has no mapped places beneath it, or has
      // stones of its own (a stone listed as just "Pakistan")
      if (own === 0 && mappedBelow(o.id)) continue
      const lat = o.lat as number
      const lng = o.lng as number
      const { x, y } = project(frame, lng, lat)
      const override = o.mapPosition && typeof o.mapPosition.x === 'number' && typeof o.mapPosition.y === 'number'
      const gemIds = [...new Set([...(o.gems ?? []).map(rel), ...(stoneGems.get(o.id) ?? []), ...(guideGems.get(o.id) ?? [])])]
      points.push({
        slug: o.slug as string,
        name: o.name,
        kind: (o.kind ?? 'locality') as OriginKind,
        country: o.country ?? null,
        region: o.region ?? null,
        lat,
        lng,
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
        gb: override ? { x: o.mapPosition!.x as number, y: o.mapPosition!.y as number } : gbPosition(lng, lat),
        count: own,
        gems: gemIds
          .map((g) => (g ? gemById.get(g) : undefined))
          .filter((g): g is { name: string; slug: string } => Boolean(g))
          .sort((a, b) => a.name.localeCompare(b.name)),
      })
    }

    const build = (parent: number | null): OriginListNode[] =>
      (kids.get(parent) ?? []).map((o) => {
        const children = build(o.id)
        return {
          slug: o.slug as string,
          name: o.name,
          kind: (o.kind ?? 'locality') as OriginKind,
          total: (count.get(o.id) ?? 0) + children.reduce((s, c) => s + c.total, 0),
          mapped: hasCoords(o),
          children,
        }
      })
    const sortTree = (nodes: OriginListNode[]): OriginListNode[] =>
      nodes.sort((a, b) => a.name.localeCompare(b.name)).map((n) => ({ ...n, children: sortTree(n.children) }))

    return { points, tree: sortTree(build(null)) }
  },
  ['origin-map'],
  { tags: ['origins', 'stones', 'gem-types', 'gem-guides'], revalidate: 600 },
)

/** The localities drawn on the Gilgit-Baltistan map (home page, Our Story). */
export async function getGbMarkers() {
  const { points } = await getOriginMap()
  return points
    .filter((p) => p.gb && p.kind === 'locality')
    .map((p) => ({ name: p.name, slug: p.slug, x: p.gb!.x, y: p.gb!.y, count: p.count }))
}
