import type { CollectionConfig } from 'payload'

import { nobody, ownerOnly } from '@/access'

/**
 * Append-only record of every money and status change (spec 12, 13).
 * Written only by server code with overrideAccess; nobody can edit or delete.
 */
export const AuditLog: CollectionConfig = {
  slug: 'audit-log',
  labels: { singular: 'Audit entry', plural: 'Audit log' },
  admin: {
    group: 'System',
    useAsTitle: 'summary',
    defaultColumns: ['createdAt', 'summary', 'actor', 'collectionSlug'],
    description: 'Who changed what, and when. Entries can never be edited or deleted.',
  },
  access: {
    read: ownerOnly,
    create: nobody,
    update: nobody,
    delete: nobody,
  },
  defaultSort: '-createdAt',
  fields: [
    { name: 'summary', type: 'text', required: true },
    { name: 'actor', type: 'relationship', relationTo: 'users' },
    { name: 'actorLabel', type: 'text', admin: { description: 'e.g. "system: auto-accept job"' } },
    { name: 'collectionSlug', type: 'text', required: true },
    { name: 'documentId', type: 'text', required: true },
    { name: 'field', type: 'text' },
    { name: 'before', type: 'json' },
    { name: 'after', type: 'json' },
  ],
  timestamps: true,
}
