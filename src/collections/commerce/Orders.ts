import type { Access, CollectionConfig, Where } from 'payload'

import { isStaffUser, staffField, staffOnly } from '@/access'
import { DEAL_STATES } from '@/domain/deal'
import { orderEndpoints } from '@/endpoints/deal-actions'

const never = () => false

/** Buyers see their own orders; staff see all. Nobody writes money or status by hand. */
const readOwn: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (!user || user.collection !== 'users') return false
  const where: Where = { buyer: { equals: user.id } }
  return where
}

export const money = (name: string, label?: string) =>
  ({
    name,
    label,
    type: 'number' as const,
    access: { create: never, update: never },
    admin: { readOnly: true, components: { Field: { path: '@/components/admin/MoneyInput#MoneyInput', clientProps: { currencyPath: 'currency' } } } },
  }) as const

export const lineItems = {
  name: 'items',
  type: 'array' as const,
  access: { create: never, update: never },
  admin: { readOnly: true },
  fields: [
    { name: 'stone', type: 'relationship' as const, relationTo: 'stones' as const, required: true },
    { name: 'sku', type: 'text' as const },
    { name: 'title', type: 'text' as const },
    { name: 'unit', type: 'text' as const },
    { name: 'quantity', type: 'number' as const, defaultValue: 1 },
    { name: 'unitPrice', type: 'number' as const },
    { name: 'lineTotal', type: 'number' as const },
  ],
}

export const timeline = {
  name: 'timeline',
  type: 'array' as const,
  access: { create: never, update: never },
  admin: { readOnly: true, initCollapsed: true },
  fields: [
    { name: 'at', type: 'date' as const, required: true },
    { name: 'action', type: 'text' as const, required: true },
    { name: 'from', type: 'text' as const },
    { name: 'to', type: 'text' as const },
    { name: 'by', type: 'text' as const },
    { name: 'note', type: 'textarea' as const },
  ],
}

/**
 * What the buyer pays (spec 8). One order per currency; it is split into one
 * deal per seller. Created only by the checkout service.
 */
export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    group: 'Sales',
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'status', 'buyer', 'total', 'createdAt'],
    description: 'Payments from buyers. Use the buttons on each deal to move it forward.',
  },
  access: { read: readOwn, create: never, update: staffOnly, delete: never },
  endpoints: orderEndpoints,
  fields: [
    {
      name: 'actions',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/DealActions#DealActions' } },
    },
    { name: 'orderNumber', type: 'text', unique: true, index: true, access: { create: never, update: never }, admin: { readOnly: true } },
    {
      name: 'status',
      type: 'select',
      index: true,
      required: true,
      defaultValue: 'awaiting_payment',
      options: DEAL_STATES.map((s) => ({ label: s.replace(/_/g, ' '), value: s })),
      access: { create: never, update: never },
      admin: { readOnly: true, position: 'sidebar', description: 'Follows its deals.' },
    },
    { name: 'buyer', type: 'relationship', relationTo: 'users', required: true, index: true, access: { create: never, update: never }, admin: { readOnly: true } },
    { name: 'currency', type: 'text', required: true, access: { create: never, update: never }, admin: { readOnly: true } },
    lineItems,
    money('subtotal'),
    money('shippingFee', 'Insured shipping'),
    {
      name: 'shippingQuoted',
      type: 'checkbox',
      defaultValue: true,
      access: { create: never, update: never },
      admin: { readOnly: true, description: 'False until BALTORO sets the shipping cost.' },
    },
    money('total'),
    { name: 'deals', type: 'relationship', relationTo: 'deals', hasMany: true, access: { create: never, update: never }, admin: { readOnly: true } },
    {
      name: 'shippingAddress',
      type: 'group',
      access: { create: never, update: never },
      admin: { readOnly: true },
      fields: [
        { name: 'name', type: 'text' },
        { name: 'line1', type: 'text' },
        { name: 'line2', type: 'text' },
        { name: 'city', type: 'text' },
        { name: 'region', type: 'text' },
        { name: 'postalCode', type: 'text' },
        { name: 'country', type: 'text' },
        { name: 'phone', type: 'text' },
      ],
    },
    {
      name: 'payment',
      type: 'group',
      access: { create: never, update: never },
      admin: { readOnly: true },
      fields: [
        { name: 'method', type: 'text' },
        { name: 'reference', type: 'text' },
        { name: 'proofs', type: 'relationship', relationTo: 'payment-proofs', hasMany: true },
        { name: 'confirmedAt', type: 'date' },
        { name: 'confirmedBy', type: 'relationship', relationTo: 'users' },
      ],
    },
    { name: 'reservedUntil', type: 'date', access: { create: never, update: never }, admin: { readOnly: true, position: 'sidebar' } },
    timeline,
    { name: 'internalNotes', type: 'textarea', access: { read: staffField, create: staffField, update: staffField }, admin: { position: 'sidebar' } },
  ],
  timestamps: true,
}
