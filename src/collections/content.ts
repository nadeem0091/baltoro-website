import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

import { anyone, nobody, ownerOnly, staffOnly } from '@/access'

import { PRIVATE_UPLOAD_DIR } from './commerce/Private'

/**
 * Phase 7 content and inboxes: policies (spec 6), contact and private-viewing
 * requests, and "Sell to BALTORO" submissions (spec 11). Inboxes are written
 * only by server actions (with Turnstile and rate limits) and read by staff.
 */

const refresh =
  (tag: string): CollectionAfterChangeHook =>
  ({ doc }) => {
    try {
      revalidateTag(tag, 'max')
    } catch {
      // Outside a Next.js request (scripts)
    }
    return doc
  }

export const Policies: CollectionConfig = {
  slug: 'policies',
  labels: { singular: 'Policy', plural: 'Policies' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'review', 'updatedAt'],
    description:
      'Shipping, returns, terms and the marketplace rules. Plain text: "## " starts a heading, "- " a bullet. Numbers in {braces} come from Marketplace Settings. [OWNER: …] marks text only you can fill in.',
  },
  access: { read: anyone, create: ownerOnly, update: ownerOnly, delete: ownerOnly },
  hooks: { afterChange: [refresh('policies')] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar' } },
    {
      name: 'review',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft: not yet checked by a lawyer', value: 'draft' },
        { label: 'Reviewed', value: 'reviewed' },
      ],
      admin: { position: 'sidebar', description: 'Drafts show on the site with a "draft" note, so links keep working.' },
    },
    {
      name: 'group',
      type: 'select',
      defaultValue: 'buying',
      options: [
        { label: 'Buying', value: 'buying' },
        { label: 'Marketplace', value: 'marketplace' },
        { label: 'Legal', value: 'legal' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'summary', type: 'textarea', admin: { description: 'One sentence shown in the policy list.' } },
    { name: 'body', type: 'textarea', required: true, admin: { rows: 30 } },
  ],
  timestamps: true,
}

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Inquiry', plural: 'Inquiries' },
  admin: {
    group: 'Inbox',
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'type', 'name', 'status', 'createdAt'],
    description: 'Contact messages and private-viewing requests from the site.',
  },
  access: { read: staffOnly, create: nobody, update: staffOnly, delete: ownerOnly },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Contact', value: 'contact' },
        { label: 'Private viewing', value: 'viewing' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'Answered', value: 'answered' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'subject', type: 'text' },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', admin: { description: 'Phone or WhatsApp' } },
    { name: 'country', type: 'text' },
    { name: 'stones', type: 'text', admin: { description: 'Stone SKUs mentioned' } },
    { name: 'message', type: 'textarea' },
    {
      name: 'viewing',
      type: 'group',
      admin: { condition: (data) => data?.type === 'viewing' },
      fields: [
        { name: 'platform', type: 'select', options: ['whatsapp', 'zoom', 'google-meet'].map((v) => ({ label: v, value: v })) },
        { name: 'timezone', type: 'text', admin: { description: "The visitor's time zone" } },
        {
          name: 'slots',
          type: 'array',
          admin: { description: 'Preferred times, shown in your time zone in the admin.' },
          fields: [{ name: 'at', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } }],
        },
      ],
    },
    { name: 'user', type: 'relationship', relationTo: 'users', admin: { readOnly: true, description: 'If the visitor was signed in' } },
    { name: 'notes', type: 'textarea', admin: { description: 'Internal notes (never shown to the visitor).' } },
  ],
  timestamps: true,
}

/** Photos sent with "Sell to BALTORO" (private: staff only). */
export const SellOfferPhotos: CollectionConfig = {
  slug: 'sell-offer-photos',
  labels: { singular: 'Sell-to-BALTORO photo', plural: 'Sell-to-BALTORO photos' },
  admin: { group: 'Inbox', hidden: true },
  access: { read: staffOnly, create: nobody, update: nobody, delete: ownerOnly },
  upload: {
    staticDir: PRIVATE_UPLOAD_DIR,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'],
    // sharp re-encodes: no EXIF/GPS is kept
    resizeOptions: { width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true },
    imageSizes: [],
  },
  fields: [],
  timestamps: true,
}

export const SellOffers: CollectionConfig = {
  slug: 'sell-offers',
  labels: { singular: 'Sell-to-BALTORO offer', plural: 'Sell-to-BALTORO offers' },
  admin: {
    group: 'Inbox',
    useAsTitle: 'summary',
    defaultColumns: ['summary', 'name', 'country', 'status', 'createdAt'],
    description: 'Stones offered to BALTORO by miners, dealers and collectors (spec 11).',
  },
  access: { read: staffOnly, create: nobody, update: staffOnly, delete: ownerOnly },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'Reviewing', value: 'reviewing' },
        { label: 'Offer made', value: 'offer_made' },
        { label: 'Bought', value: 'bought' },
        { label: 'Declined', value: 'declined' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'summary', type: 'text', admin: { readOnly: true } },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'phone', type: 'text', required: true, admin: { description: 'WhatsApp or phone' } },
        { name: 'email', type: 'email' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'country', type: 'text' },
        { name: 'region', type: 'text', admin: { description: 'Region, valley or city' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'gemType', type: 'relationship', relationTo: 'gem-types' },
        { name: 'gemOther', type: 'text', admin: { description: 'If the gem is not in the list' } },
        { name: 'form', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'weight', type: 'text', admin: { description: 'Approximate weight, as written' } },
        { name: 'quantity', type: 'text' },
        { name: 'askingPrice', type: 'text', admin: { description: 'Optional, as written' } },
      ],
    },
    { name: 'notes', type: 'textarea' },
    { name: 'photos', type: 'relationship', relationTo: 'sell-offer-photos', hasMany: true, admin: { readOnly: true } },
    { name: 'videoLink', type: 'text', admin: { description: 'Video link the seller sent, if any. Open with care.' } },
    { name: 'user', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
    { name: 'internalNotes', type: 'textarea', admin: { description: 'Never shown to the seller.' } },
  ],
  timestamps: true,
}

export const CONTENT_COLLECTIONS = [Policies, Inquiries, SellOfferPhotos, SellOffers]
