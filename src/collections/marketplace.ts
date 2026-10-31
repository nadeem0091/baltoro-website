import { revalidateTag } from 'next/cache'
import type { Access, CollectionConfig, FieldAccess, Where } from 'payload'

import { hasRole, isActive, isOwnerUser, isStaffUser, nobody, ownerField, ownerOnly, staffField, staffOnly } from '@/access'

import { applicationEndpoints } from '@/endpoints/marketplace-admin'
import { refreshSellerStats } from '@/lib/marketplace/conversations'

import { PRIVATE_UPLOAD_DIR } from './commerce/Private'

/**
 * Marketplace data (spec 9). Every collection is written only by server
 * services (create/update: nobody through the API) and read under strict rules.
 */

const never = () => false
const uid = (user: unknown) => (user && typeof user === 'object' && 'id' in user ? (user as { id: number }).id : null)
const relId = (v: unknown) => (v && typeof v === 'object' ? (v as { id: unknown }).id : v)

const ownerOr = (field: string): Access => ({ req: { user } }) => {
  if (isOwnerUser(user)) return true
  if (!user || user.collection !== 'users' || !isActive(user)) return false
  const where: Where = { [field]: { equals: user.id } }
  return where
}
const staffOr = (fields: string[]): Access => ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (!user || user.collection !== 'users' || !isActive(user)) return false
  const where: Where = { or: fields.map((f) => ({ [f]: { equals: user.id } })) }
  return where
}

// ── Seller applications ──────────────────────────────────────────────

/** ID documents and payout details are readable by the Owner and the applicant only (not Staff). */
const ownerOrApplicant: FieldAccess = ({ req: { user }, doc }) =>
  isOwnerUser(user) || Boolean(user && doc && relId(doc.user) === user.id)

export const SellerApplications: CollectionConfig = {
  slug: 'seller-applications',
  labels: { singular: 'Seller application', plural: 'Seller applications' },
  admin: {
    group: 'Marketplace',
    useAsTitle: 'shopName',
    defaultColumns: ['shopName', 'status', 'user', 'country', 'createdAt'],
    description: 'Approve, reject, or ask for more information with the buttons at the top of each application.',
  },
  access: { read: staffOr(['user']), create: nobody, update: ownerOnly, delete: ownerOnly },
  endpoints: applicationEndpoints,
  fields: [
    { name: 'decision', type: 'ui', admin: { components: { Field: '@/components/admin/ApplicationActions#ApplicationActions' } } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'submitted',
      index: true,
      options: [
        { label: 'Submitted', value: 'submitted' },
        { label: 'More information needed', value: 'more_info' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      access: { update: never },
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true, access: { update: never }, admin: { readOnly: true } },
    { name: 'shopName', type: 'text', required: true, access: { update: never } },
    { name: 'about', type: 'textarea', access: { update: never } },
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', access: { update: never } },
        { name: 'country', type: 'text', access: { update: never } },
        { name: 'phone', type: 'text', access: { update: never } },
      ],
    },
    {
      name: 'sellerType',
      type: 'select',
      options: ['miner', 'dealer', 'cutter', 'collector', 'company'].map((v) => ({ label: v[0].toUpperCase() + v.slice(1), value: v })),
      access: { update: never },
    },
    { name: 'specialties', type: 'relationship', relationTo: 'gem-types', hasMany: true, access: { update: never } },
    {
      name: 'documents',
      type: 'group',
      access: { read: ownerOrApplicant, update: never },
      admin: { description: 'Private. Only you (Owner) can open these.' },
      fields: [
        { name: 'idDocument', type: 'relationship', relationTo: 'id-documents' },
        { name: 'selfie', type: 'relationship', relationTo: 'id-documents' },
        { name: 'business', type: 'relationship', relationTo: 'id-documents', hasMany: true },
      ],
    },
    { name: 'payoutMethod', type: 'relationship', relationTo: 'payout-methods', access: { read: ownerOrApplicant, update: never } },
    {
      type: 'row',
      fields: [
        { name: 'agreementAccepted', type: 'checkbox', access: { update: never }, admin: { readOnly: true } },
        { name: 'agreementVersion', type: 'text', access: { update: never }, admin: { readOnly: true } },
      ],
    },
    { name: 'decisionNote', type: 'textarea', access: { update: never }, admin: { readOnly: true, description: 'Shown to the applicant.' } },
    { name: 'decidedAt', type: 'date', access: { update: never }, admin: { readOnly: true, position: 'sidebar' } },
    { name: 'internalNotes', type: 'textarea', access: { read: staffField, update: ownerField } },
  ],
  timestamps: true,
}

/** Private upload for identity and business documents (spec 9.3, 13). */
export const IdDocuments: CollectionConfig = {
  slug: 'id-documents',
  labels: { singular: 'ID document', plural: 'ID documents' },
  admin: { group: 'Marketplace', useAsTitle: 'filename', description: 'Private. Owner only. Deleted after the retention period in Marketplace Settings.' },
  access: { read: ownerOr('uploadedBy'), create: nobody, update: nobody, delete: ownerOnly },
  upload: {
    staticDir: PRIVATE_UPLOAD_DIR,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'],
    resizeOptions: { width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true },
    imageSizes: [],
  },
  fields: [
    {
      name: 'purpose',
      type: 'select',
      required: true,
      options: [
        { label: 'Identity document', value: 'id' },
        { label: 'Selfie holding the document', value: 'selfie' },
        { label: 'Business document', value: 'business' },
        { label: 'Trade application document', value: 'trade' },
      ],
    },
    { name: 'uploadedBy', type: 'relationship', relationTo: 'users', required: true, index: true },
  ],
  timestamps: true,
}

/** Where a seller is paid. Never shown to buyers or staff; never logged. */
export const PayoutMethods: CollectionConfig = {
  slug: 'payout-methods',
  labels: { singular: 'Payout method', plural: 'Payout methods' },
  admin: { group: 'Marketplace', useAsTitle: 'label', defaultColumns: ['label', 'type', 'user'] },
  access: { read: ownerOr('user'), create: nobody, update: nobody, delete: ownerOnly },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Bank account (IBAN)', value: 'iban' },
        { label: 'JazzCash', value: 'jazzcash' },
        { label: 'Easypaisa', value: 'easypaisa' },
        { label: 'Payoneer', value: 'payoneer' },
        { label: 'International wire', value: 'wire' },
      ],
    },
    { name: 'label', type: 'text', admin: { description: 'e.g. "Meezan Bank ••• 4821" (no full numbers)' } },
    { name: 'accountName', type: 'text', required: true },
    { name: 'details', type: 'textarea', required: true, admin: { description: 'Account number / IBAN / wallet / email, bank name, SWIFT.' } },
  ],
  timestamps: true,
}

// ── Messages ─────────────────────────────────────────────────────────

export const Threads: CollectionConfig = {
  slug: 'threads',
  admin: { group: 'Marketplace', useAsTitle: 'subject', defaultColumns: ['subject', 'buyer', 'seller', 'lastMessageAt'] },
  access: { read: staffOr(['buyer', 'sellerUser']), create: nobody, update: nobody, delete: ownerOnly },
  defaultSort: '-lastMessageAt',
  fields: [
    { name: 'subject', type: 'text', required: true },
    { name: 'stone', type: 'relationship', relationTo: 'stones', index: true },
    { name: 'deal', type: 'relationship', relationTo: 'deals', index: true },
    { name: 'buyer', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'seller', type: 'relationship', relationTo: 'seller-profiles', required: true },
    { name: 'sellerUser', type: 'relationship', relationTo: 'users', index: true },
    { name: 'lastMessageAt', type: 'date', index: true },
    { name: 'lastPreview', type: 'text' },
    {
      name: 'read',
      type: 'group',
      fields: [
        { name: 'buyerAt', type: 'date' },
        { name: 'sellerAt', type: 'date' },
        { name: 'buyerNotifiedAt', type: 'date' },
        { name: 'sellerNotifiedAt', type: 'date' },
      ],
    },
  ],
  timestamps: true,
}

/** Participants of the message's thread, or staff (disputes and reports; stated in the terms). */
const readMessages: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (!user || user.collection !== 'users' || !isActive(user)) return false
  const where: Where = { or: [{ 'thread.buyer': { equals: user.id } }, { 'thread.sellerUser': { equals: user.id } }] }
  return where
}

export const Messages: CollectionConfig = {
  slug: 'messages',
  admin: { group: 'Marketplace', useAsTitle: 'body', defaultColumns: ['body', 'author', 'thread', 'createdAt'] },
  access: { read: readMessages, create: nobody, update: nobody, delete: ownerOnly },
  defaultSort: 'createdAt',
  fields: [
    { name: 'thread', type: 'relationship', relationTo: 'threads', required: true, index: true },
    { name: 'author', type: 'relationship', relationTo: 'users', required: true },
    {
      name: 'authorRole',
      type: 'select',
      required: true,
      options: ['buyer', 'seller', 'staff'].map((v) => ({ label: v, value: v })),
    },
    { name: 'body', type: 'textarea', required: true, admin: { description: 'As shown to the other side (contact details masked before payment).' } },
    { name: 'originalBody', type: 'textarea', access: { read: staffField }, admin: { description: 'Unmasked text, for disputes and reports only.' } },
    { name: 'masked', type: 'checkbox', defaultValue: false },
    { name: 'attachments', type: 'upload', relationTo: 'media', hasMany: true },
  ],
  timestamps: true,
}

// ── Offers ───────────────────────────────────────────────────────────

export const Offers: CollectionConfig = {
  slug: 'offers',
  admin: { group: 'Marketplace', useAsTitle: 'id', defaultColumns: ['stone', 'amount', 'status', 'buyer', 'expiresAt'] },
  access: { read: staffOr(['buyer', 'sellerUser']), create: nobody, update: nobody, delete: ownerOnly },
  defaultSort: '-createdAt',
  fields: [
    { name: 'stone', type: 'relationship', relationTo: 'stones', required: true, index: true },
    { name: 'buyer', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'seller', type: 'relationship', relationTo: 'seller-profiles', required: true },
    { name: 'sellerUser', type: 'relationship', relationTo: 'users', index: true },
    { name: 'currency', type: 'text', required: true },
    { name: 'amount', type: 'number', required: true, admin: { description: 'Minor units' } },
    { name: 'counterAmount', type: 'number' },
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'pending',
      options: ['pending', 'countered', 'accepted', 'declined', 'expired', 'withdrawn', 'purchased'].map((v) => ({ label: v, value: v })),
    },
    { name: 'message', type: 'textarea' },
    { name: 'expiresAt', type: 'date', index: true },
    { name: 'acceptedPrice', type: 'number', admin: { description: 'Price the buyer may check out at' } },
    { name: 'acceptedUntil', type: 'date' },
    { name: 'quote', type: 'relationship', relationTo: 'quote-requests', admin: { description: 'Set when this price came from a trade quote' } },
    {
      name: 'history',
      type: 'array',
      fields: [
        { name: 'at', type: 'date' },
        { name: 'by', type: 'text' },
        { name: 'event', type: 'text' },
        { name: 'amount', type: 'number' },
      ],
    },
  ],
  timestamps: true,
}

// ── Reviews ──────────────────────────────────────────────────────────

/** Seller ratings are public; buyer ratings are visible to sellers only (spec 9.7). Hidden reviews: staff only. */
const readReviews: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  const publicSide: Where = { and: [{ direction: { equals: 'buyer_to_seller' } }, { hidden: { not_equals: true } }] }
  if (user && user.collection === 'users' && hasRole(user, 'seller') && isActive(user)) {
    const where: Where = { or: [publicSide, { and: [{ direction: { equals: 'seller_to_buyer' } }, { hidden: { not_equals: true } }] }] }
    return where
  }
  if (user && user.collection === 'users') {
    const where: Where = { or: [publicSide, { author: { equals: user.id } }] }
    return where
  }
  return publicSide
}

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: { group: 'Marketplace', useAsTitle: 'comment', defaultColumns: ['direction', 'rating', 'seller', 'hidden', 'createdAt'] },
  access: { read: readReviews, create: nobody, update: ownerOnly, delete: never },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        // Hiding or showing a review changes the seller's public rating
        if (operation === 'update' && Boolean(previousDoc?.hidden) !== Boolean(doc.hidden))
          await refreshSellerStats(req.payload, Number(relId(doc.seller)))
        try {
          revalidateTag('reviews', 'max')
        } catch {
          // Outside a Next.js request (scripts)
        }
        return doc
      },
    ],
  },
  fields: [
    { name: 'deal', type: 'relationship', relationTo: 'deals', required: true, index: true, access: { update: never } },
    {
      name: 'direction',
      type: 'select',
      required: true,
      options: [
        { label: 'Buyer reviews seller', value: 'buyer_to_seller' },
        { label: 'Seller reviews buyer', value: 'seller_to_buyer' },
      ],
      access: { update: never },
    },
    { name: 'author', type: 'relationship', relationTo: 'users', required: true, access: { read: staffField, update: never } },
    { name: 'authorName', type: 'text', access: { update: never } },
    { name: 'seller', type: 'relationship', relationTo: 'seller-profiles', required: true, index: true, access: { update: never } },
    { name: 'buyer', type: 'relationship', relationTo: 'users', required: true, index: true, access: { read: staffField, update: never } },
    { name: 'rating', type: 'number', required: true, min: 1, max: 5, access: { update: never } },
    {
      type: 'row',
      fields: [
        { name: 'accuracy', type: 'number', min: 1, max: 5, access: { update: never } },
        { name: 'communication', type: 'number', min: 1, max: 5, access: { update: never } },
        { name: 'shipping', type: 'number', min: 1, max: 5, access: { update: never } },
      ],
    },
    { name: 'comment', type: 'textarea', maxLength: 2000, access: { update: never } },
    { name: 'reply', type: 'textarea', maxLength: 1000, access: { update: never } },
    { name: 'repliedAt', type: 'date', access: { update: never } },
    {
      name: 'hidden',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Hide a review that breaks the rules. Reviews are never edited.' },
    },
  ],
  timestamps: true,
}

// ── Reports ──────────────────────────────────────────────────────────

export const Reports: CollectionConfig = {
  slug: 'reports',
  admin: { group: 'Marketplace', useAsTitle: 'reason', defaultColumns: ['reason', 'targetType', 'status', 'createdAt'] },
  access: { read: staffOr(['reporter']), create: nobody, update: staffOnly, delete: ownerOnly },
  fields: [
    { name: 'reporter', type: 'relationship', relationTo: 'users', access: { update: never } },
    {
      name: 'targetType',
      type: 'select',
      required: true,
      options: ['stone', 'message', 'user', 'seller'].map((v) => ({ label: v, value: v })),
      access: { update: never },
    },
    { name: 'stone', type: 'relationship', relationTo: 'stones', access: { update: never } },
    { name: 'message', type: 'relationship', relationTo: 'messages', access: { update: never } },
    { name: 'user', type: 'relationship', relationTo: 'users', access: { update: never } },
    { name: 'seller', type: 'relationship', relationTo: 'seller-profiles', access: { update: never } },
    {
      name: 'reason',
      type: 'select',
      required: true,
      options: [
        { label: 'Not as described', value: 'misdescribed' },
        { label: 'Undisclosed treatment', value: 'treatment' },
        { label: 'Imitation or lab-created sold as natural', value: 'imitation' },
        { label: 'Prohibited item', value: 'prohibited' },
        { label: 'Suspected fraud', value: 'fraud' },
        { label: 'Asked to deal outside BALTORO', value: 'outside' },
        { label: 'Abusive behavior', value: 'abuse' },
        { label: 'Something else', value: 'other' },
      ],
      access: { update: never },
    },
    { name: 'details', type: 'textarea', access: { update: never } },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'open',
      options: ['open', 'reviewing', 'closed'].map((v) => ({ label: v, value: v })),
      admin: { position: 'sidebar' },
    },
    { name: 'resolution', type: 'textarea' },
  ],
  timestamps: true,
}

// ── Payouts ──────────────────────────────────────────────────────────

/** Ledger of money sent to sellers (spec 9.9). Created when the Owner records a payout. */
export const Payouts: CollectionConfig = {
  slug: 'payouts',
  admin: { group: 'Sales', useAsTitle: 'reference', defaultColumns: ['seller', 'amount', 'currency', 'paidAt', 'reference'] },
  access: {
    read: ({ req: { user } }) => {
      if (isOwnerUser(user)) return true
      if (!user || user.collection !== 'users' || !isActive(user)) return false
      const where: Where = { sellerUser: { equals: uid(user) } }
      return where
    },
    create: nobody,
    update: nobody,
    delete: never,
  },
  defaultSort: '-paidAt',
  fields: [
    { name: 'deal', type: 'relationship', relationTo: 'deals', required: true, index: true },
    { name: 'seller', type: 'relationship', relationTo: 'seller-profiles', required: true, index: true },
    { name: 'sellerUser', type: 'relationship', relationTo: 'users', index: true },
    { name: 'currency', type: 'text', required: true },
    { name: 'gross', type: 'number', required: true },
    { name: 'commission', type: 'number', required: true },
    { name: 'amount', type: 'number', required: true, admin: { description: 'Paid to the seller, minor units' } },
    { name: 'method', type: 'text', admin: { description: 'e.g. "JazzCash" (never the account number)' } },
    { name: 'reference', type: 'text', required: true },
    { name: 'paidAt', type: 'date', required: true },
    { name: 'recordedBy', type: 'relationship', relationTo: 'users' },
  ],
  timestamps: true,
}

export const MARKETPLACE_COLLECTIONS = [SellerApplications, IdDocuments, PayoutMethods, Threads, Messages, Offers, Reviews, Reports, Payouts]
