import type { Access, CollectionConfig, Where } from 'payload'
import path from 'path'
import { fileURLToPath } from 'url'

import { isOwnerUser, nobody, ownerOnly, staffOnly } from '@/access'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Private files: payment proofs (and, from Phase 5, ID documents and payout
 * details). Never on the public CDN: stored in the private R2 bucket when
 * configured (signed, short-lived links), otherwise in a folder that is not
 * public. Payload checks read access on every download.
 */
export const PRIVATE_UPLOAD_DIR = path.resolve(dirname, '../../../private-uploads')

const ownerOrUploader: Access = ({ req: { user } }) => {
  if (isOwnerUser(user)) return true
  if (!user || user.collection !== 'users') return false
  const where: Where = { uploadedBy: { equals: user.id } }
  return where
}

export const PaymentProofs: CollectionConfig = {
  slug: 'payment-proofs',
  labels: { singular: 'Payment proof', plural: 'Payment proofs' },
  admin: {
    group: 'Sales',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'order', 'uploadedBy', 'createdAt'],
    description: 'Private. Only you (Owner) and the buyer who uploaded it can open these.',
  },
  // Created only by the buyer's "upload payment proof" action (checked server-side)
  access: { read: ownerOrUploader, create: nobody, update: nobody, delete: ownerOnly },
  upload: {
    staticDir: PRIVATE_UPLOAD_DIR,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'],
    // sharp re-encodes images, which also strips EXIF/GPS
    resizeOptions: { width: 3000, height: 3000, fit: 'inside', withoutEnlargement: true },
    imageSizes: [],
  },
  fields: [
    { name: 'order', type: 'relationship', relationTo: 'orders', required: true, index: true, admin: { readOnly: true } },
    { name: 'uploadedBy', type: 'relationship', relationTo: 'users', required: true, index: true, admin: { readOnly: true } },
    { name: 'note', type: 'text', admin: { readOnly: true } },
  ],
  timestamps: true,
}

/** In-site notification center (spec 5). Email copies are sent by the notify service. */
export const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: { group: 'System', useAsTitle: 'title', defaultColumns: ['title', 'user', 'readAt', 'createdAt'] },
  access: {
    read: ({ req: { user } }) => {
      if (!user || user.collection !== 'users') return false
      const where: Where = { user: { equals: user.id } }
      return where
    },
    create: nobody,
    update: nobody, // marked read by a server action that checks the owner
    delete: ownerOnly,
  },
  defaultSort: '-createdAt',
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'type', type: 'text', required: true },
    { name: 'title', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    { name: 'link', type: 'text' },
    { name: 'readAt', type: 'date', index: true },
  ],
  timestamps: true,
}

/** "Tell me when an unheated 3–5 ct aquamarine is listed" (spec 9.2). */
export const SavedSearches: CollectionConfig = {
  slug: 'saved-searches',
  admin: { group: 'People', useAsTitle: 'name', defaultColumns: ['name', 'user', 'active', 'lastNotifiedAt'] },
  access: {
    read: ({ req: { user } }) => {
      if (isOwnerUser(user)) return true
      if (!user || user.collection !== 'users') return false
      const where: Where = { user: { equals: user.id } }
      return where
    },
    create: nobody,
    update: nobody,
    delete: nobody,
  },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'name', type: 'text', required: true },
    { name: 'query', type: 'text', required: true, admin: { description: 'Collection filters, as in the page address' } },
    { name: 'active', type: 'checkbox', defaultValue: true },
    { name: 'lastNotifiedAt', type: 'date' },
  ],
  timestamps: true,
}

/** Simple fixed-window rate limits, stored in Postgres (no extra service). */
export const RateLimits: CollectionConfig = {
  slug: 'rate-limits',
  admin: { group: 'System', hidden: true },
  access: { read: staffOnly, create: nobody, update: nobody, delete: nobody },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, index: true },
    { name: 'count', type: 'number', required: true, defaultValue: 0 },
    { name: 'resetAt', type: 'date', required: true },
  ],
}
