import type { CollectionConfig } from 'payload'

import {
  anyone,
  isStaffUser,
  ownerField,
  ownerOnly,
  ROLES,
  staffField,
  staffOrSelf,
} from '@/access'
import { DISPLAY_CURRENCIES } from '@/domain/money'
import { forgotPasswordEmail, verifyEmail } from '@/lib/email/templates'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: 'People',
    defaultColumns: ['name', 'email', 'roles', 'accountStatus'],
    useAsTitle: 'name',
  },
  auth: {
    verify: {
      generateEmailSubject: () => 'Confirm your email for BALTORO',
      generateEmailHTML: ({ token, user }) => verifyEmail({ token: token ?? '', name: (user as { name?: string })?.name }),
    },
    forgotPassword: {
      expiration: 60 * 60 * 1000,
      generateEmailSubject: () => 'Reset your BALTORO password',
      generateEmailHTML: (args) => forgotPasswordEmail({ token: args?.token ?? '' }),
    },
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 60 * 60 * 24 * 7,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    // Only Owner and Staff can open /admin. Buyers and sellers use /account.
    admin: ({ req: { user } }) => isStaffUser(user),
    create: anyone, // public sign-up; roles are locked by field access below
    read: staffOrSelf(),
    update: staffOrSelf(),
    delete: ownerOnly,
  },
  hooks: {
    beforeChange: [
      async ({ req, operation, data }) => {
        // The very first account becomes the Owner, but only when it is created on the
        // admin "create first user" screen. Scripts and public sign-ups never get Owner.
        const path = req.url ? new URL(req.url, 'http://local').pathname : ''
        if (operation === 'create' && path.endsWith('/users/first-register')) {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (totalDocs === 0) data.roles = ['owner']
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'phone',
      type: 'text',
      admin: { description: 'Phone / WhatsApp with country code. Required for sellers and at checkout.' },
    },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      defaultValue: ['buyer'],
      required: true,
      saveToJWT: true,
      options: ROLES.map((r) => ({ label: r[0].toUpperCase() + r.slice(1), value: r })),
      access: { create: ownerField, update: ownerField },
    },
    {
      name: 'accountStatus',
      type: 'select',
      defaultValue: 'active',
      required: true,
      saveToJWT: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Suspended', value: 'suspended' },
        { label: 'Banned', value: 'banned' },
      ],
      access: { create: staffField, update: staffField },
      admin: { position: 'sidebar' },
    },
    {
      name: 'sellerProfile',
      type: 'relationship',
      relationTo: 'seller-profiles',
      access: { create: staffField, update: staffField },
      admin: { position: 'sidebar' },
    },
    {
      name: 'tradeTier',
      type: 'relationship',
      relationTo: 'trade-tiers',
      // Set when a trade application is approved; only the Owner changes it
      access: { create: ownerField, update: ownerField },
      admin: { position: 'sidebar', description: 'Wholesale price level (with the Trade role).' },
    },
    {
      name: 'tradeAlerts',
      type: 'relationship',
      relationTo: 'gem-types',
      hasMany: true,
      access: { create: staffField, update: staffField },
      admin: { description: 'Gem types this trade buyer wants new-arrival emails for. They change it on the site.' },
    },
    {
      name: 'displayCurrency',
      type: 'select',
      defaultValue: 'USD',
      options: DISPLAY_CURRENCIES.map((c) => ({ label: c, value: c })),
    },
    {
      name: 'wishlist',
      type: 'relationship',
      relationTo: 'stones',
      hasMany: true,
      admin: { description: 'Saved stones' },
    },
    {
      name: 'addresses',
      type: 'array',
      maxRows: 10,
      fields: [
        { name: 'label', type: 'text', admin: { description: 'e.g. Home, Studio' } },
        { name: 'name', type: 'text', required: true },
        { name: 'line1', type: 'text', required: true },
        { name: 'line2', type: 'text' },
        {
          type: 'row',
          fields: [
            { name: 'city', type: 'text', required: true },
            { name: 'region', type: 'text' },
            { name: 'postalCode', type: 'text' },
          ],
        },
        { name: 'country', type: 'text', required: true },
        { name: 'phone', type: 'text', required: true },
        { name: 'isDefault', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      access: { read: staffField, create: staffField, update: staffField },
      admin: { description: 'Only Owner and Staff can see this.' },
    },
    {
      name: 'isSample',
      type: 'checkbox',
      defaultValue: false,
      access: { create: staffField, update: staffField, read: staffField },
      admin: { position: 'sidebar', description: 'Sample data. Delete all samples before launch.' },
    },
  ],
  timestamps: true,
}
