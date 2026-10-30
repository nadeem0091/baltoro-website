import type { Payload, PayloadRequest } from 'payload'

type AuditInput = {
  summary: string
  collectionSlug: string
  documentId: string | number
  field?: string
  before?: unknown
  after?: unknown
  actorLabel?: string
}

/** Writes one audit entry. Never include private data (ID numbers, bank details) in before/after. */
export async function audit(payload: Payload, req: PayloadRequest | undefined, entry: AuditInput) {
  await payload.create({
    collection: 'audit-log',
    overrideAccess: true,
    req,
    data: {
      ...entry,
      documentId: String(entry.documentId),
      actor: req?.user && req.user.collection === 'users' ? req.user.id : undefined,
      // JSON fields need an object; wrap plain values so any value can be logged
      before: entry.before === undefined ? undefined : { value: entry.before as never },
      after: entry.after === undefined ? undefined : { value: entry.after as never },
    },
  })
}
