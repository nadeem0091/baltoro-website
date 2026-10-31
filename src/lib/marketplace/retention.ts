import type { Payload } from 'payload'

import { audit } from '@/lib/audit'

const DAY = 24 * 3600_000
const relId = (v: unknown): number | null =>
  v && typeof v === 'object' ? ((v as { id: number }).id ?? null) : typeof v === 'number' ? v : null

/**
 * Deletes identity and business documents when they are no longer needed
 * (spec 13: "retention period from settings"; promised in Privacy and the
 * Seller Agreement). After `idRetentionDays` (Marketplace Settings):
 * - documents of seller or trade applications that were rejected;
 * - documents of sellers who left: shops that are banned, counted from the
 *   last change to the shop.
 * Active and suspended sellers keep theirs (an open case may need them).
 * The files go from the private bucket as well (Payload deletes the file).
 */
export async function purgeIdDocuments(payload: Payload, now = new Date()) {
  const settings = await payload.findGlobal({ slug: 'marketplace-settings', overrideAccess: true, depth: 0 })
  const days = Math.max(30, settings.idRetentionDays ?? 365)
  const before = new Date(now.getTime() - days * DAY).toISOString()
  const ids = new Set<number>()

  const sellerApps = await payload.find({
    collection: 'seller-applications',
    where: { and: [{ status: { equals: 'rejected' } }, { decidedAt: { less_than: before } }] },
    depth: 0,
    limit: 200,
    overrideAccess: true,
    select: { documents: true },
  })
  for (const a of sellerApps.docs) {
    for (const d of [a.documents?.idDocument, a.documents?.selfie, ...(a.documents?.business ?? [])]) {
      const id = relId(d)
      if (id) ids.add(id)
    }
  }
  const tradeApps = await payload.find({
    collection: 'trade-applications',
    where: { and: [{ status: { equals: 'rejected' } }, { decidedAt: { less_than: before } }] },
    depth: 0,
    limit: 200,
    overrideAccess: true,
    select: { documents: true },
  })
  for (const a of tradeApps.docs) for (const d of a.documents ?? []) if (relId(d)) ids.add(relId(d)!)

  const gone = await payload.find({
    collection: 'seller-profiles',
    where: { and: [{ status: { equals: 'banned' } }, { updatedAt: { less_than: before } }] },
    depth: 0,
    limit: 200,
    overrideAccess: true,
    select: { user: true },
  })
  const leftUsers = gone.docs.map((p) => relId(p.user)).filter((u): u is number => u !== null)
  if (leftUsers.length) {
    const docs = await payload.find({
      collection: 'id-documents',
      where: { uploadedBy: { in: leftUsers } },
      depth: 0,
      limit: 1000,
      overrideAccess: true,
      select: { purpose: true },
    })
    for (const d of docs.docs) ids.add(d.id)
  }

  if (!ids.size) return 0
  const res = await payload.delete({ collection: 'id-documents', where: { id: { in: [...ids] } }, overrideAccess: true })
  const deleted = res.docs.length
  if (deleted)
    await audit(payload, undefined, {
      summary: `Deleted ${deleted} identity/business document(s) after the ${days}-day retention period`,
      collectionSlug: 'id-documents',
      documentId: [...ids][0],
      after: { count: deleted, days, ids: [...ids] },
      actorLabel: 'system',
    })
  return deleted
}
