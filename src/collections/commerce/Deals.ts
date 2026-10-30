import type { Access, CollectionConfig, FieldAccess, Where } from 'payload'

import { isStaffUser, staffField } from '@/access'
import { DEAL_STATES } from '@/domain/deal'

import { dealEndpoints } from '@/endpoints/deal-actions'

import { lineItems, money, timeline } from './Orders'

const never = () => false

/** Buyer sees deals they bought; seller sees deals they sell; staff see all. */
const readDeals: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (!user || user.collection !== 'users') return false
  const where: Where = { or: [{ buyer: { equals: user.id } }, { sellerUser: { equals: user.id } }] }
  return where
}

const relId = (v: unknown) => (v && typeof v === 'object' ? (v as { id: unknown }).id : v)

/** The buyer's address reaches a seller only on Route B (seller ships direct) and only once paid. */
const addressReadable: FieldAccess = ({ req: { user }, doc }) => {
  if (isStaffUser(user)) return true
  if (!user || !doc) return false
  if (relId(doc.buyer) === user.id) return true
  const paid = !['awaiting_quote', 'awaiting_payment', 'payment_review', 'cancelled'].includes(doc.status)
  return relId(doc.sellerUser) === user.id && doc.route === 'B' && paid
}

/** Commission and payout are between BALTORO and the seller: never shown to the buyer. */
const sellerOrStaff: FieldAccess = ({ req: { user }, doc }) =>
  isStaffUser(user) || Boolean(user && doc && relId(doc.sellerUser) === user.id)

/**
 * What one seller fulfils and is paid for (spec 8). Status changes only
 * through the deal service, which follows src/domain/deal.ts.
 */
export const Deals: CollectionConfig = {
  slug: 'deals',
  admin: {
    group: 'Sales',
    useAsTitle: 'dealNumber',
    defaultColumns: ['dealNumber', 'status', 'seller', 'total', 'updatedAt'],
    description: 'Each deal shows the steps you can take right now at the top.',
  },
  access: { read: readDeals, create: never, update: ({ req: { user } }) => isStaffUser(user), delete: never },
  endpoints: dealEndpoints,
  fields: [
    {
      name: 'actions',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/DealActions#DealActions' } },
    },
    { name: 'dealNumber', type: 'text', unique: true, index: true, access: { create: never, update: never }, admin: { readOnly: true } },
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'awaiting_payment',
      options: DEAL_STATES.map((s) => ({ label: s.replace(/_/g, ' '), value: s })),
      access: { create: never, update: never },
      admin: { readOnly: true, position: 'sidebar' },
    },
    { name: 'order', type: 'relationship', relationTo: 'orders', required: true, index: true, access: { create: never, update: never }, admin: { readOnly: true } },
    { name: 'buyer', type: 'relationship', relationTo: 'users', required: true, index: true, access: { create: never, update: never }, admin: { readOnly: true } },
    { name: 'seller', type: 'relationship', relationTo: 'seller-profiles', required: true, access: { create: never, update: never }, admin: { readOnly: true } },
    {
      name: 'sellerUser',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      access: { read: staffField, create: never, update: never },
      admin: { readOnly: true, position: 'sidebar' },
    },
    { name: 'isHouse', type: 'checkbox', defaultValue: false, access: { create: never, update: never }, admin: { readOnly: true, position: 'sidebar' } },
    {
      name: 'route',
      type: 'select',
      options: [
        { label: 'A: seller ships to BALTORO', value: 'A' },
        { label: 'B: seller ships to buyer', value: 'B' },
      ],
      access: { create: never, update: never },
      admin: { readOnly: true, position: 'sidebar' },
    },
    { name: 'currency', type: 'text', required: true, access: { create: never, update: never }, admin: { readOnly: true } },
    lineItems,
    money('subtotal'),
    money('shippingFee', 'Insured shipping'),
    money('total'),
    { ...money('commission'), access: { read: sellerOrStaff, create: never, update: never } },
    { ...money('payoutDue', 'Payout due to seller'), access: { read: sellerOrStaff, create: never, update: never } },
    {
      name: 'shippingAddress',
      type: 'group',
      access: { read: addressReadable, create: never, update: never },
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
      name: 'tracking',
      type: 'group',
      access: { create: never, update: never },
      admin: { readOnly: true },
      fields: [
        { name: 'carrier', type: 'text' },
        { name: 'number', type: 'text' },
        { name: 'url', type: 'text' },
      ],
    },
    {
      name: 'dates',
      type: 'group',
      access: { create: never, update: never },
      admin: { readOnly: true },
      fields: [
        { name: 'paidAt', type: 'date' },
        { name: 'shipBy', type: 'date' },
        { name: 'shippedAt', type: 'date' },
        { name: 'deliveredAt', type: 'date' },
        { name: 'reminderAt', type: 'date', index: true },
        { name: 'reminderSent', type: 'checkbox' },
        { name: 'inspectionEndsAt', type: 'date', index: true },
        { name: 'acceptedAt', type: 'date' },
        { name: 'completedAt', type: 'date' },
      ],
    },
    {
      name: 'problem',
      type: 'group',
      access: { create: never, update: never },
      admin: { readOnly: true },
      fields: [
        { name: 'description', type: 'textarea' },
        { name: 'reportedAt', type: 'date' },
        { name: 'resolution', type: 'textarea' },
      ],
    },
    timeline,
    { name: 'internalNotes', type: 'textarea', access: { read: staffField, create: staffField, update: staffField }, admin: { position: 'sidebar' } },
  ],
  timestamps: true,
}
