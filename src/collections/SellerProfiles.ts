import type { Access, CollectionConfig, Where } from 'payload'
import { slugField } from 'payload'

import { isStaffUser, staffField, staffOnly } from '@/access'

/** Public storefronts are visible only while active; staff and the owner see all. */
const readProfiles: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (user?.collection === 'users') {
    const where: Where = { or: [{ status: { equals: 'active' } }, { user: { equals: user.id } }] }
    return where
  }
  return { status: { equals: 'active' } }
}

const staffOrProfileOwner: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (!user || user.collection !== 'users') return false
  return { user: { equals: user.id } }
}

export const SellerProfiles: CollectionConfig = {
  slug: 'seller-profiles',
  labels: { singular: 'Seller', plural: 'Sellers' },
  admin: {
    group: 'People',
    useAsTitle: 'shopName',
    defaultColumns: ['shopName', 'level', 'status', 'verified', 'isHouse'],
  },
  access: {
    read: readProfiles,
    create: staffOnly, // created by approving a seller application (Phase 5)
    update: staffOrProfileOwner,
    delete: staffOnly,
  },
  fields: [
    { name: 'shopName', type: 'text', required: true },
    slugField({ fieldToUse: 'shopName' }),
    {
      name: 'isHouse',
      type: 'checkbox',
      defaultValue: false,
      access: { create: staffField, update: staffField },
      admin: { position: 'sidebar', description: 'Tick only for BALTORO itself.' },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      access: { create: staffField, update: staffField, read: staffField },
      admin: { position: 'sidebar', description: 'The account that owns this shop. Empty for BALTORO.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'active',
          options: [
            { label: 'Active', value: 'active' },
            { label: 'Suspended', value: 'suspended' },
            { label: 'Banned', value: 'banned' },
          ],
          access: { create: staffField, update: staffField },
        },
        {
          name: 'level',
          type: 'select',
          required: true,
          defaultValue: 'new',
          options: [
            { label: 'New (every listing reviewed)', value: 'new' },
            { label: 'Trusted (auto-publish)', value: 'trusted' },
          ],
          access: { create: staffField, update: staffField },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'verified',
          type: 'checkbox',
          label: 'Verified Seller',
          defaultValue: false,
          access: { create: staffField, update: staffField },
        },
        {
          name: 'verifiedAt',
          type: 'date',
          access: { create: staffField, update: staffField },
        },
      ],
    },
    {
      name: 'location',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'city', type: 'text' },
            { name: 'country', type: 'text' },
          ],
        },
      ],
    },
    { name: 'tagline', type: 'text', admin: { description: 'One short line under the shop name.' } },
    { name: 'about', type: 'textarea' },
    { name: 'specialties', type: 'relationship', relationTo: 'gem-types', hasMany: true },
    {
      type: 'row',
      fields: [
        { name: 'logo', type: 'upload', relationTo: 'media' },
        { name: 'banner', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'stats',
      type: 'group',
      admin: { description: 'Calculated automatically from completed deals.' },
      access: { create: staffField, update: staffField },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'completedSales', type: 'number', defaultValue: 0 },
            { name: 'ratingAverage', type: 'number', min: 0, max: 5 },
            { name: 'ratingCount', type: 'number', defaultValue: 0 },
            { name: 'responseHours', type: 'number', admin: { description: 'Typical reply time' } },
          ],
        },
      ],
    },
    {
      name: 'isSample',
      type: 'checkbox',
      defaultValue: false,
      access: { create: staffField, update: staffField },
      admin: { position: 'sidebar', description: 'Sample data. Delete all samples before launch.' },
    },
  ],
  timestamps: true,
}
