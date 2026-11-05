import { revalidateTag } from 'next/cache'
import type { Payload, PayloadRequest } from 'payload'

import { audit } from '@/lib/audit'

import { MarketplaceError } from './sellers'

const id = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number }).id : (v as number))

/**
 * Merges a duplicate or misspelled gem node into another (Update 02+03 B4): its stones and
 * children move across, every saved reference follows, its name becomes an alias, and its
 * old address redirects (301). Nothing that linked to it is lost.
 */
export async function mergeGemType(payload: Payload, req: PayloadRequest, fromId: number, intoId: number) {
  const context = { disableRevalidate: true }
  if (fromId === intoId) throw new MarketplaceError('Choose a different gem to merge into.')
  const [from, into] = await Promise.all([
    payload.findByID({ collection: 'gem-types', id: fromId, depth: 0, overrideAccess: true }).catch(() => null),
    payload.findByID({ collection: 'gem-types', id: intoId, depth: 0, overrideAccess: true }).catch(() => null),
  ])
  if (!from || !into) throw new MarketplaceError('That gem no longer exists.')
  if (into.status === 'pending') throw new MarketplaceError('Approve the gem you are merging into first.')

  // Refuse to merge a node into something beneath it, which would orphan that branch
  let walker: unknown = into.parent
  for (let i = 0; walker && i < 8; i++) {
    if (id(walker) === fromId) throw new MarketplaceError('A gem cannot be merged into one of its own types.')
    const up = await payload.findByID({ collection: 'gem-types', id: id(walker), depth: 0, overrideAccess: true })
    walker = up.parent
  }

  // Children and stones
  const children = await payload.find({ collection: 'gem-types', where: { parent: { equals: fromId } }, limit: 2000, pagination: false, depth: 0, overrideAccess: true })
  for (const c of children.docs) {
    await payload.update({ collection: 'gem-types', id: c.id, data: { parent: intoId }, overrideAccess: true, context })
  }
  const stones = await payload.find({ collection: 'stones', where: { gemType: { equals: fromId } }, limit: 20000, pagination: false, depth: 0, overrideAccess: true, select: { slug: true } })
  for (const s of stones.docs) {
    await payload.update({ collection: 'stones', id: s.id, data: { gemType: intoId }, overrideAccess: true, context })
  }

  // Everything else that points at it
  await payload.update({ collection: 'sell-offers', where: { gemType: { equals: fromId } }, data: { gemType: intoId }, overrideAccess: true, context })
  const lists = [
    ['seller-profiles', 'specialties'],
    ['seller-applications', 'specialties'],
    ['subscribers', 'interests'],
    ['trade-applications', 'gems'],
    ['users', 'tradeAlerts'],
  ] as const
  for (const [collection, field] of lists) {
    const docs = await payload.find({ collection, where: { [field]: { equals: fromId } }, limit: 20000, pagination: false, depth: 0, overrideAccess: true })
    for (const d of docs.docs) {
      const current = ((d as unknown as Record<string, unknown>)[field] as unknown[] | null) ?? []
      const next = [...new Set(current.map(id).map((v) => (v === fromId ? intoId : v)))]
      await payload.update({ collection, id: d.id, data: { [field]: next } as never, overrideAccess: true, context })
    }
  }

  // The old name still finds it, and the old address still works
  const aliases = [...new Set([...(into.aliases ?? []), from.name, ...(from.aliases ?? [])])].filter((a) => a !== into.name)
  await payload.update({ collection: 'gem-types', id: intoId, data: { aliases }, overrideAccess: true, context })
  const oldPath = `/gems/${from.slug}`
  const newPath = `/gems/${into.slug}`
  const pointing = await payload.find({ collection: 'redirects', where: { 'to.url': { equals: oldPath } }, limit: 500, pagination: false, depth: 0, overrideAccess: true })
  for (const r of pointing.docs) {
    await payload.update({ collection: 'redirects', id: r.id, data: { to: { type: 'custom', url: newPath } }, overrideAccess: true, context })
  }
  // Already there if an earlier attempt stopped part-way: the merge can simply be run again
  const existing = await payload.find({ collection: 'redirects', where: { from: { equals: oldPath } }, limit: 1, depth: 0, overrideAccess: true })
  if (existing.docs[0]) {
    await payload.update({ collection: 'redirects', id: existing.docs[0].id, data: { to: { type: 'custom', url: newPath } }, overrideAccess: true, context })
  } else {
    await payload.create({ collection: 'redirects', data: { from: oldPath, to: { type: 'custom', url: newPath } }, overrideAccess: true, context })
  }

  await payload.delete({ collection: 'gem-types', id: fromId, overrideAccess: true, context })
  await audit(payload, req, {
    summary: `Gem "${from.name}" merged into "${into.name}" (${stones.totalDocs} stones moved)`,
    collectionSlug: 'gem-types',
    documentId: intoId,
    before: { merged: from.name, slug: from.slug },
    after: { into: into.name, stones: stones.totalDocs },
  })
  try {
    for (const tag of ['gem-types', 'stones', 'redirects']) revalidateTag(tag, 'max')
  } catch {
    // Outside a Next.js request (scripts, tests): nothing cached to refresh
  }
  return { into: into.slug, stones: stones.totalDocs, children: children.totalDocs }
}
