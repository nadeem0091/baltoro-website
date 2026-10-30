import type { CollectionConfig } from 'payload'

import { nobody, ownerOnly, staffOnly } from '@/access'

/**
 * "New arrivals, first look" newsletter sign-ups. Created only by the
 * server action (never through the public API). Emails go out with Resend
 * from Phase 4, with a confirmation step (double opt-in).
 */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: { group: 'People', useAsTitle: 'email', defaultColumns: ['email', 'status', 'source', 'createdAt'] },
  access: { read: staffOnly, create: nobody, update: staffOnly, delete: ownerOnly },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Waiting for confirmation', value: 'pending' },
        { label: 'Subscribed', value: 'subscribed' },
        { label: 'Unsubscribed', value: 'unsubscribed' },
      ],
    },
    { name: 'source', type: 'text', defaultValue: 'home' },
    {
      name: 'token',
      type: 'text',
      index: true,
      access: { read: () => false, update: () => false },
      admin: { hidden: true },
    },
    { name: 'confirmedAt', type: 'date', admin: { readOnly: true } },
    { name: 'interests', type: 'relationship', relationTo: 'gem-types', hasMany: true },
  ],
  timestamps: true,
}
