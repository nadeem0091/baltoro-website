import { revalidateTag } from 'next/cache'
import type { Access, CollectionConfig, Where } from 'payload'

import { anyone, isActive, isStaffUser, nobody, ownerField, ownerOnly, staffField } from '@/access'
import { tradeApplicationEndpoints } from '@/endpoints/trade-admin'
import { moneyField } from '@/fields/money'

/**
 * Trade (wholesale) portal (spec 10). Applications, tiers and quote requests.
 * Applications and quotes are written only by server services.
 */

const never = () => false

const staffOr = (fields: string[]): Access => ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (!user || user.collection !== 'users' || !isActive(user)) return false
  const where: Where = { or: fields.map((f) => ({ [f]: { equals: user.id } })) }
  return where
}

/** Tiers the Owner manages, e.g. "Trade" and "Trade Plus". Higher rank = better prices. */
export const TradeTiers: CollectionConfig = {
  slug: 'trade-tiers',
  labels: { singular: 'Trade tier', plural: 'Trade tiers' },
  admin: {
    group: 'Trade',
    useAsTitle: 'name',
    defaultColumns: ['name', 'rank', 'houseDiscountPercent'],
    description: 'Wholesale price levels. A buyer in a higher tier also gets the prices of lower tiers when that is cheaper.',
  },
  // Names are public (shown on the trade page); prices live on the stones
  access: { read: anyone, create: ownerOnly, update: ownerOnly, delete: ownerOnly },
  hooks: {
    afterChange: [
      ({ doc }) => {
        try {
          revalidateTag('trade-tiers', 'max')
        } catch {
          // Outside a Next.js request (scripts)
        }
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'Short code, e.g. trade or trade-plus' } },
    { name: 'rank', type: 'number', required: true, defaultValue: 1, admin: { description: '1 = basic trade, 2 = better, and so on.' } },
    {
      name: 'houseDiscountPercent',
      type: 'number',
      min: 0,
      max: 90,
      admin: {
        description:
          "For BALTORO's own stones without a trade price: this % off the listed price. Leave empty for none. Never applied to other sellers' stones.",
      },
    },
    { name: 'description', type: 'textarea', admin: { description: 'What this tier gets. Shown to approved trade buyers.' } },
  ],
}

export const TradeApplications: CollectionConfig = {
  slug: 'trade-applications',
  labels: { singular: 'Trade application', plural: 'Trade applications' },
  admin: {
    group: 'Trade',
    useAsTitle: 'businessName',
    defaultColumns: ['businessName', 'businessType', 'country', 'status', 'createdAt'],
    description: 'Approve with a tier, reject, or ask for more information with the panel at the top.',
  },
  access: { read: staffOr(['user']), create: nobody, update: ownerOnly, delete: ownerOnly },
  endpoints: tradeApplicationEndpoints,
  fields: [
    { name: 'decision', type: 'ui', admin: { components: { Field: '@/components/admin/TradeApplicationActions#TradeApplicationActions' } } },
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
    { name: 'businessName', type: 'text', required: true, access: { update: never } },
    {
      name: 'businessType',
      type: 'select',
      options: ['jeweler', 'designer', 'dealer', 'cutter', 'manufacturer', 'retailer'].map((v) => ({ label: v[0].toUpperCase() + v.slice(1), value: v })),
      access: { update: never },
    },
    { name: 'country', type: 'text', access: { update: never } },
    { name: 'website', type: 'text', access: { update: never }, admin: { description: 'Website or social media page' } },
    { name: 'monthlyVolume', type: 'text', access: { update: never }, admin: { description: 'Expected monthly volume, as the applicant wrote it' } },
    { name: 'gems', type: 'relationship', relationTo: 'gem-types', hasMany: true, access: { update: never } },
    { name: 'message', type: 'textarea', access: { update: never } },
    // Optional business documents: private (Owner and the applicant only)
    { name: 'documents', type: 'relationship', relationTo: 'id-documents', hasMany: true, access: { read: ({ req: { user }, doc }) => Boolean(user && (user.roles?.includes('owner') || doc?.user === user.id || doc?.user?.id === user.id)), update: never } },
    { name: 'tier', type: 'relationship', relationTo: 'trade-tiers', access: { update: never }, admin: { readOnly: true, position: 'sidebar' } },
    { name: 'decisionNote', type: 'textarea', access: { update: never }, admin: { readOnly: true, description: 'Shown to the applicant.' } },
    { name: 'decidedAt', type: 'date', access: { update: never }, admin: { readOnly: true, position: 'sidebar' } },
    { name: 'internalNotes', type: 'textarea', access: { read: staffField, update: ownerField } },
  ],
  timestamps: true,
}

/**
 * A trade buyer's request for prices (spec 10: request-a-quote basket).
 * One request per seller; the seller (or BALTORO for its own stones) answers
 * with a price per stone, which the buyer can then pay at checkout.
 */
export const QuoteRequests: CollectionConfig = {
  slug: 'quote-requests',
  labels: { singular: 'Quote request', plural: 'Quote requests' },
  admin: {
    group: 'Trade',
    useAsTitle: 'number',
    defaultColumns: ['number', 'buyer', 'seller', 'status', 'createdAt'],
    description: 'Quotes are answered on the site: open the request link shown in each record.',
  },
  access: { read: staffOr(['buyer', 'sellerUser']), create: nobody, update: nobody, delete: ownerOnly },
  defaultSort: '-createdAt',
  fields: [
    { name: 'open', type: 'ui', admin: { components: { Field: '@/components/admin/QuoteLink#QuoteLink' } } },
    { name: 'number', type: 'text', required: true, unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'open',
      index: true,
      options: [
        { label: 'Waiting for prices', value: 'open' },
        { label: 'Quoted', value: 'quoted' },
        { label: 'Declined', value: 'declined' },
        { label: 'Withdrawn', value: 'withdrawn' },
      ],
    },
    { name: 'buyer', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'seller', type: 'relationship', relationTo: 'seller-profiles', required: true, index: true },
    { name: 'sellerUser', type: 'relationship', relationTo: 'users', index: true },
    { name: 'isHouse', type: 'checkbox', defaultValue: false, index: true },
    { name: 'note', type: 'textarea', admin: { description: "The buyer's note" } },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'stone', type: 'relationship', relationTo: 'stones', required: true },
        { name: 'sku', type: 'text' },
        { name: 'title', type: 'text' },
        { name: 'request', type: 'text', admin: { description: 'Quantity or size the buyer needs' } },
        moneyField({ name: 'quotedPrice', admin: { description: 'Total for this listing, in the stone currency' } }),
        { name: 'currency', type: 'text' },
      ],
    },
    { name: 'reply', type: 'textarea', admin: { description: "The seller's message with the quote" } },
    { name: 'validUntil', type: 'date' },
    { name: 'quotedAt', type: 'date' },
  ],
  timestamps: true,
}

export const TRADE_COLLECTIONS = [TradeTiers, TradeApplications, QuoteRequests]
