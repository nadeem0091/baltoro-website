import type { Access, CollectionConfig, FieldAccess, Where } from 'payload'

import { isSellerUser, isStaffUser, isTradeUser, staffField, staffOrDocUserField } from '@/access'
import { DISTRIBUTIONS, legacyColorOptions, PHENOMENA, SATURATIONS, SECONDARY_HUES, TONES } from '@/domain/colors'
import { LISTING_CURRENCIES } from '@/domain/money'
import { moneyField } from '@/fields/money'
import { STONE_FORMS } from '@/components/stone/gem-art-options'

import { stoneReviewEndpoints } from '@/endpoints/marketplace-admin'

import { auditStatusChange, prepareStone, setSpecimenSizeClass, revalidateStone } from './hooks'

export const PUBLIC_STATUSES = ['live', 'reserved', 'sold'] as const

export const STONE_STATUSES = [
  { label: 'Draft', value: 'draft' },
  { label: 'Pending review', value: 'pending' },
  { label: 'Changes requested', value: 'changes' },
  { label: 'Live', value: 'live' },
  { label: 'Paused', value: 'paused' },
  { label: 'Reserved', value: 'reserved' },
  { label: 'Sold', value: 'sold' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Hidden', value: 'hidden' },
] as const

const readStones: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  // Public: listed statuses, from sellers who are not suspended or banned (spec 9.3)
  const listed: Where[] = [{ status: { in: [...PUBLIC_STATUSES] } }, { 'seller.status': { equals: 'active' } }]
  // Trade-only stones are visible to approved trade buyers only (spec 10)
  if (!isTradeUser(user)) listed.push({ or: [{ 'trade.tradeOnly': { equals: false } }, { 'trade.tradeOnly': { exists: false } }] })
  const isPublic: Where = { and: listed }
  if (user?.collection === 'users') {
    const where: Where = { or: [isPublic, { sellerUser: { equals: user.id } }] }
    return where
  }
  return isPublic
}

const updateStones: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (!user || !isSellerUser(user)) return false
  return { sellerUser: { equals: user.id } }
}

/** Private to staff and the listing's own seller: never in public output. */
const privateToSeller: { read: FieldAccess } = { read: staffOrDocUserField('sellerUser') }
const staffWrite = { create: staffField, update: staffField }

export const Stones: CollectionConfig = {
  slug: 'stones',
  admin: {
    group: 'Catalog',
    useAsTitle: 'title',
    defaultColumns: ['title', 'sku', 'status', 'seller', 'updatedAt'],
    listSearchableFields: ['title', 'sku'],
    description: 'Every stone on the site. Only Live, Reserved and Sold stones are public.',
  },
  access: {
    read: readStones,
    create: ({ req: { user } }) => isStaffUser(user) || isSellerUser(user),
    update: updateStones,
    delete: ({ req: { user } }) => isStaffUser(user),
  },
  endpoints: stoneReviewEndpoints,
  hooks: {
    beforeValidate: [prepareStone, setSpecimenSizeClass],
    afterChange: [auditStatusChange, revalidateStone],
    afterDelete: [revalidateStone],
  },
  fields: [
    {
      name: 'review',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/ListingReview#ListingReview' } },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Basics',
          fields: [
            {
              name: 'title',
              type: 'text',
              admin: { description: 'Leave empty to fill automatically, e.g. "4.21 ct Oval Aquamarine".' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'status',
                  type: 'select',
                  required: true,
                  defaultValue: 'draft',
                  options: [...STONE_STATUSES],
                  access: staffWrite,
                },
                {
                  name: 'seller',
                  type: 'relationship',
                  relationTo: 'seller-profiles',
                  admin: { description: 'Empty = BALTORO.' },
                  access: staffWrite,
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'featured', type: 'checkbox', defaultValue: false, access: staffWrite },
                { name: 'newArrival', type: 'checkbox', defaultValue: true, access: staffWrite },
              ],
            },
            { name: 'shortDescription', type: 'textarea', maxLength: 280 },
            { name: 'description', type: 'richText' },
          ],
        },
        {
          label: 'Photos & video',
          fields: [
            {
              name: 'images',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              admin: { description: 'Drag to reorder. The first photo is the cover.' },
            },
            { name: 'videos', type: 'upload', relationTo: 'media', hasMany: true },
            { name: 'has360', type: 'checkbox', label: 'One of the videos is a 360° turn', defaultValue: false },
            {
              name: 'lightingPair',
              type: 'group',
              label: 'Daylight vs warm light (optional)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'daylight', type: 'upload', relationTo: 'media' },
                    { name: 'warmLight', type: 'upload', relationTo: 'media' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'What it is',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'gemType', type: 'relationship', relationTo: 'gem-types', required: true },
                { name: 'variety', type: 'text', admin: { description: 'e.g. Rubellite, Paraíba' } },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'form',
                  type: 'select',
                  required: true,
                  defaultValue: 'faceted',
                  options: STONE_FORMS.map((f) => ({ label: f.label, value: f.value })),
                },
                { name: 'shape', type: 'relationship', relationTo: 'shapes' },
              ],
            },
            {
              name: 'colorName',
              type: 'text',
              admin: { description: 'In words, e.g. "Medium sea blue"' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'family',
                  type: 'relationship',
                  relationTo: 'color-families',
                  index: true,
                  label: 'Color family',
                  admin: { description: 'For color pages and filters. Empty = the first color of the gem.' },
                },
                {
                  name: 'shade',
                  type: 'relationship',
                  relationTo: 'color-shades',
                  index: true,
                  label: 'Shade',
                  admin: { description: 'Optional: a trade name for the color, within the family.' },
                },
              ],
            },
            {
              // Staff only: a lab-only term may be used only when the lab report states it (Part C)
              name: 'labColorStated',
              type: 'checkbox',
              defaultValue: false,
              label: 'The lab report states this color term',
              access: { update: staffField, create: staffField },
              admin: { description: 'Required before a lab-only shade such as pigeon\'s blood can be used.' },
            },
            {
              type: 'row',
              fields: [
                { name: 'secondaryHue', type: 'select', options: [...SECONDARY_HUES], label: 'Secondary hue' },
                { name: 'tone', type: 'select', index: true, options: [...TONES] },
                { name: 'saturation', type: 'select', index: true, options: [...SATURATIONS] },
                { name: 'distribution', type: 'select', options: [...DISTRIBUTIONS], label: 'Color distribution' },
              ],
            },
            {
              name: 'colorChange',
              type: 'group',
              label: 'Color change',
              admin: { description: 'Only for stones that change color.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'daylight', type: 'text', label: 'In daylight' },
                    { name: 'incandescent', type: 'text', label: 'In incandescent light' },
                  ],
                },
              ],
            },
            { name: 'phenomena', type: 'select', hasMany: true, options: [...PHENOMENA] },
            // Old single color: hidden, kept until its values are confirmed moved
            { name: 'colorFamily', type: 'select', index: true, options: legacyColorOptions, admin: { hidden: true } },
            {
              type: 'row',
              fields: [
                {
                  name: 'colorHex',
                  type: 'text',
                  admin: { description: 'Swatch color. Leave empty to use the gem type color.' },
                },
              ],
            },
            {
              name: 'clarity',
              type: 'select',
              options: [
                { label: 'Loupe clean', value: 'loupe-clean' },
                { label: 'Eye clean', value: 'eye-clean' },
                { label: 'Slightly included', value: 'slightly-included' },
                { label: 'Included', value: 'included' },
                { label: 'Opaque', value: 'opaque' },
              ],
            },
            { name: 'transparency', type: 'text', admin: { description: 'Optional, e.g. Transparent, Translucent' } },
          ],
        },
        {
          label: 'Size',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'carats',
                  type: 'number',
                  min: 0,
                  admin: { step: 0.01, description: 'Carat weight, 2 decimals' },
                },
                { name: 'grams', type: 'number', min: 0, admin: { description: 'For rough and specimens' } },
              ],
            },
            {
              name: 'dimensions',
              type: 'group',
              label: 'Dimensions (mm)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'length', type: 'number', min: 0, admin: { step: 0.01 } },
                    { name: 'width', type: 'number', min: 0, admin: { step: 0.01 } },
                    { name: 'depth', type: 'number', min: 0, admin: { step: 0.01 } },
                  ],
                },
              ],
            },
            {
              // Collector details for mineral specimens (Update 02+03 B1). Size is the
              // dimensions above (stored in mm, shown in cm for specimens).
              name: 'specimen',
              type: 'group',
              label: 'Specimen',
              admin: { condition: (data) => data?.form === 'specimen' },
              fields: [
                {
                  name: 'matrix',
                  type: 'text',
                  admin: { description: 'What it sits on or grows with, e.g. "Aquamarine on Muscovite".' },
                },
                {
                  name: 'associated',
                  type: 'text',
                  hasMany: true,
                  label: 'Associated minerals',
                },
                {
                  name: 'sizeClass',
                  type: 'select',
                  label: 'Collector size class',
                  options: [
                    { label: 'Thumbnail', value: 'thumbnail' },
                    { label: 'Miniature', value: 'miniature' },
                    { label: 'Small cabinet', value: 'small-cabinet' },
                    { label: 'Cabinet', value: 'cabinet' },
                    { label: 'Museum', value: 'museum' },
                  ],
                  admin: { description: 'Worked out from the largest dimension when left empty.' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'pieces', type: 'number', min: 1, admin: { description: 'Parcels & beads' } },
                { name: 'quantity', type: 'number', min: 0, defaultValue: 1, admin: { description: 'How many available' } },
              ],
            },
          ],
        },
        {
          label: 'Nature & treatment',
          fields: [
            {
              name: 'nature',
              type: 'select',
              required: true,
              defaultValue: 'natural',
              options: [
                { label: 'Natural', value: 'natural' },
                { label: 'Lab-created', value: 'lab-created' },
                { label: 'Imitation (never allowed for sale)', value: 'imitation' },
              ],
            },
            {
              name: 'treatment',
              type: 'relationship',
              relationTo: 'treatments',
              required: true,
              admin: { description: 'Always shown to buyers. Choose "None" only if you are sure.' },
            },
            { name: 'treatmentNotes', type: 'textarea' },
          ],
        },
        {
          label: 'Origin',
          fields: [
            {
              name: 'origin',
              type: 'relationship',
              relationTo: 'origins',
              admin: { description: 'Leave empty if unknown. Never guess an origin.' },
            },
            {
              type: 'row',
              fields: [
                { name: 'originCountry', type: 'text', admin: { description: 'If the locality is not in the list' } },
                { name: 'mine', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Certificate',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'lab', type: 'relationship', relationTo: 'labs' },
                { name: 'reportNumber', type: 'text' },
              ],
            },
            { name: 'reportUrl', type: 'text', admin: { description: 'Link to check the report on the lab website' } },
            { name: 'certificatePdf', type: 'upload', relationTo: 'media' },
          ],
        },
        {
          label: 'BALTORO Verified',
          description: 'Only for stones BALTORO has physically inspected.',
          fields: [
            {
              name: 'inspection',
              type: 'group',
              access: staffWrite,
              fields: [
                { name: 'verified', type: 'checkbox', label: 'BALTORO Verified', defaultValue: false },
                {
                  type: 'row',
                  fields: [
                    { name: 'date', type: 'date' },
                    {
                      name: 'inspector',
                      type: 'relationship',
                      relationTo: 'users',
                      access: { read: staffField },
                    },
                  ],
                },
                { name: 'notes', type: 'textarea', access: { read: staffField } },
                { name: 'photos', type: 'upload', relationTo: 'media', hasMany: true },
              ],
            },
          ],
        },
        {
          label: 'Price',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'currency',
                  type: 'select',
                  required: true,
                  defaultValue: 'USD',
                  options: LISTING_CURRENCIES.map((c) => ({ label: c, value: c })),
                },
                {
                  name: 'pricingUnit',
                  type: 'select',
                  required: true,
                  defaultValue: 'stone',
                  options: [
                    { label: 'Per stone', value: 'stone' },
                    { label: 'Per carat', value: 'carat' },
                    { label: 'Per gram', value: 'gram' },
                    { label: 'Per kilogram', value: 'kg' },
                    { label: 'Per lot', value: 'lot' },
                  ],
                },
              ],
            },
            moneyField({ name: 'price', currencyPath: 'currency' }),
            { name: 'priceOnRequest', type: 'checkbox', defaultValue: false },
            moneyField({
              name: 'compareAtPrice',
              label: 'Was (only for a genuine reduction)',
              currencyPath: 'currency',
            }),
            {
              type: 'row',
              fields: [
                { name: 'acceptOffers', type: 'checkbox', defaultValue: false },
              ],
            },
            moneyField({
              name: 'minimumOffer',
              label: 'Private minimum offer',
              currencyPath: 'currency',
              access: privateToSeller,
              admin: { description: 'Never shown to buyers. Lower offers are declined automatically.' },
            }),
          ],
        },
        {
          label: 'Trade',
          fields: [
            {
              name: 'trade',
              type: 'group',
              access: privateToSeller,
              fields: [
                { name: 'tradeOnly', type: 'checkbox', defaultValue: false },
                { name: 'moq', type: 'number', label: 'Minimum order quantity', min: 1 },
                // Phase 1 fields, replaced by `prices` (per tier). Kept hidden so no data is dropped; not used anywhere.
                moneyField({ name: 'tradePrice', admin: { hidden: true } }),
                moneyField({ name: 'tradePlusPrice', admin: { hidden: true } }),
                {
                  name: 'prices',
                  type: 'array',
                  labels: { singular: 'Trade price', plural: 'Trade prices' },
                  admin: { description: 'Price per trade tier, in the same unit as the listed price (per stone, per carat…).' },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'tier', type: 'relationship', relationTo: 'trade-tiers', required: true },
                        moneyField({ name: 'price', required: true, currencyPath: 'currency' }),
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Shipping',
          fields: [
            {
              name: 'shipsFrom',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'country', type: 'text', defaultValue: 'Pakistan' },
                    { name: 'city', type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    // ── Sidebar ──
    {
      name: 'sku',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', readOnly: true, description: 'Created automatically.' },
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'sellerUser',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      access: { read: staffField, create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true, description: 'Filled from the seller.' },
    },
    // Calculated on every save, for filtering and sorting (never typed by hand)
    {
      name: 'priceUsd',
      type: 'number',
      index: true,
      access: { create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true, description: 'Total price in USD cents, for sorting.' },
    },
    // "Price on request" stones sort last in both directions
    {
      name: 'priceSortAsc',
      type: 'number',
      index: true,
      access: { create: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'priceSortDesc',
      type: 'number',
      index: true,
      access: { create: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'rankScore',
      type: 'number',
      index: true,
      defaultValue: 0,
      access: { create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'hasVideo',
      type: 'checkbox',
      defaultValue: false,
      access: { create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'stats',
      type: 'group',
      access: { ...privateToSeller, create: () => false, update: () => false },
      admin: { position: 'sidebar' },
      fields: [
        { name: 'views', type: 'number', defaultValue: 0, admin: { readOnly: true } },
        { name: 'saves', type: 'number', defaultValue: 0, admin: { readOnly: true } },
        { name: 'messages', type: 'number', defaultValue: 0, admin: { readOnly: true } },
        { name: 'offers', type: 'number', defaultValue: 0, admin: { readOnly: true } },
      ],
    },
    {
      name: 'moderation',
      type: 'group',
      access: { read: staffOrDocUserField('sellerUser'), create: staffField, update: staffField },
      admin: { position: 'sidebar' },
      fields: [
        { name: 'note', type: 'textarea', admin: { description: 'Shown to the seller when changes are requested or the listing is rejected.' } },
        { name: 'reviewedAt', type: 'date', admin: { readOnly: true } },
      ],
    },
    {
      name: 'fraudFlags',
      type: 'array',
      access: { read: staffField, create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true, description: 'Automatic checks. Look closely before approving.' },
      fields: [
        { name: 'code', type: 'text' },
        { name: 'detail', type: 'text' },
      ],
    },
    {
      name: 'isSample',
      type: 'checkbox',
      defaultValue: false,
      access: staffWrite,
      admin: { position: 'sidebar', description: 'Sample data. Delete all samples before launch.' },
    },
  ],
  timestamps: true,
}
