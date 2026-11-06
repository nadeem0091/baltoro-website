import { revalidateTag } from 'next/cache'
import type { Payload, PayloadRequest } from 'payload'

import { audit } from '@/lib/audit'

import { MarketplaceError } from './sellers'

const id = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number }).id : (v as number))

/**
 * Merges a duplicate or misspelled origin into another (Update 02+03 D): its stones, videos
 * and places beneath it move across, its name becomes an alias, and /origin/<old> redirects.
 */
export async function mergeOrigin(payload: Payload, req: PayloadRequest, fromId: number, intoId: number) {
  const context = { disableRevalidate: true }
  if (fromId === intoId) throw new MarketplaceError('Choose a different place to merge into.')
  const [from, into] = await Promise.all([
    payload.findByID({ collection: 'origins', id: fromId, depth: 0, overrideAccess: true }).catch(() => null),
    payload.findByID({ collection: 'origins', id: intoId, depth: 0, overrideAccess: true }).catch(() => null),
  ])
  if (!from || !into) throw new MarketplaceError('That place no longer exists.')
  if (into.status === 'pending') throw new MarketplaceError('Approve the place you are merging into first.')

  let walker: unknown = into.parent
  for (let i = 0; walker && i < 6; i++) {
    if (id(walker) === fromId) throw new MarketplaceError('A place cannot be merged into a place inside it.')
    const up = await payload.findByID({ collection: 'origins', id: id(walker), depth: 0, overrideAccess: true })
    walker = up.parent
  }

  const children = await payload.find({ collection: 'origins', where: { parent: { equals: fromId } }, limit: 2000, pagination: false, depth: 0, overrideAccess: true })
  for (const c of children.docs) {
    await payload.update({ collection: 'origins', id: c.id, data: { parent: intoId }, overrideAccess: true, context })
  }
  const stones = await payload.find({ collection: 'stones', where: { origin: { equals: fromId } }, limit: 20000, pagination: false, depth: 0, overrideAccess: true, select: { slug: true } })
  for (const s of stones.docs) {
    await payload.update({ collection: 'stones', id: s.id, data: { origin: intoId }, overrideAccess: true, context })
  }
  await payload.update({ collection: 'videos', where: { origin: { equals: fromId } }, data: { origin: intoId }, overrideAccess: true, context })

  const aliases = [...new Set([...(into.aliases ?? []), from.name, ...(from.aliases ?? [])])].filter((a) => a !== into.name)
  const gems = [...new Set([...(into.gems ?? []).map(id), ...(from.gems ?? []).map(id)])]
  await payload.update({ collection: 'origins', id: intoId, data: { aliases, gems }, overrideAccess: true, context })

  const oldPath = `/origin/${from.slug}`
  const newPath = `/origin/${into.slug}`
  const pointing = await payload.find({ collection: 'redirects', where: { 'to.url': { equals: oldPath } }, limit: 500, pagination: false, depth: 0, overrideAccess: true })
  for (const r of pointing.docs) {
    await payload.update({ collection: 'redirects', id: r.id, data: { to: { type: 'custom', url: newPath } }, overrideAccess: true, context })
  }
  const existing = await payload.find({ collection: 'redirects', where: { from: { equals: oldPath } }, limit: 1, depth: 0, overrideAccess: true })
  if (existing.docs[0]) {
    await payload.update({ collection: 'redirects', id: existing.docs[0].id, data: { to: { type: 'custom', url: newPath } }, overrideAccess: true, context })
  } else {
    await payload.create({ collection: 'redirects', data: { from: oldPath, to: { type: 'custom', url: newPath } }, overrideAccess: true, context })
  }

  await payload.delete({ collection: 'origins', id: fromId, overrideAccess: true, context })
  await audit(payload, req, {
    summary: `Origin "${from.name}" merged into "${into.name}" (${stones.totalDocs} stones moved)`,
    collectionSlug: 'origins',
    documentId: intoId,
    before: { merged: from.name, slug: from.slug },
    after: { into: into.name, stones: stones.totalDocs },
  })
  try {
    for (const tag of ['origins', 'stones', 'redirects', 'videos']) revalidateTag(tag, 'max')
  } catch {
    // Outside a Next.js request (scripts, tests): nothing cached to refresh
  }
  return { into: into.slug, stones: stones.totalDocs, children: children.totalDocs }
}
