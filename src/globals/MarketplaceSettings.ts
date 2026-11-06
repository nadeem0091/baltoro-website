import type { GlobalConfig } from 'payload'

import { ownerOnly, staffOnly } from '@/access'
import { revalidateGlobal } from './revalidate'

/** Rules of the marketplace. Read by server code only (never sent raw to browsers). */
export const MarketplaceSettings: GlobalConfig = {
  slug: 'marketplace-settings',
  label: 'Marketplace Settings',
  admin: { group: 'Settings' },
  access: { read: staffOnly, update: ownerOnly },
  hooks: { afterChange: [revalidateGlobal('marketplace-settings')] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Secure Deal',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'reservationHours',
                  type: 'number',
                  required: true,
                  defaultValue: 48,
                  min: 1,
                  admin: { description: 'Stones are held this long while the buyer pays.' },
                },
                {
                  name: 'shipDeadlineDays',
                  type: 'number',
                  required: true,
                  defaultValue: 5,
                  min: 1,
                  admin: { description: 'Seller must ship within this many days of payment.' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'inspectionDays',
                  type: 'number',
                  required: true,
                  defaultValue: 7,
                  min: 1,
                  admin: { description: 'Buyer inspection period, starting at delivery.' },
                },
                { name: 'autoAccept', type: 'checkbox', defaultValue: true },
              ],
            },
            {
              name: 'marketplaceCheckout',
              type: 'checkbox',
              defaultValue: false,
              label: 'Allow checkout of stones from other sellers',
              admin: { description: 'Off until the marketplace launches (Phase 5). BALTORO stones can always be bought.' },
            },
            {
              name: 'shippingFees',
              type: 'array',
              label: 'Insured shipping fees (BALTORO ships)',
              admin: {
                description:
                  'First matching row wins. Countries: comma-separated codes like US, GB, AE, or * for everywhere else. If nothing matches, the buyer gets a shipping quote from you before paying.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'zone', type: 'text', required: true, admin: { description: 'e.g. USA & Canada' } },
                    { name: 'countries', type: 'text', required: true },
                    { name: 'upToValueUsd', type: 'number', min: 0, admin: { description: 'Order value up to (USD). Empty = any.' } },
                    { name: 'feeUsd', type: 'number', required: true, min: 0, admin: { description: 'Fee in USD' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'daysMin',
                      type: 'number',
                      min: 1,
                      max: 60,
                      label: 'Arrives in, from (business days)',
                      admin: { description: 'e.g. 3. Stone pages show "Arrives in 3–5 business days" once both are filled.' },
                    },
                    { name: 'daysMax', type: 'number', min: 1, max: 60, label: 'to (business days)', admin: { description: 'e.g. 5' } },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'offerCheckoutHours', type: 'number', defaultValue: 48, min: 1 },
                { name: 'allowRouteB', type: 'checkbox', label: 'Allow Route B (Trusted sellers ship direct)', defaultValue: false },
              ],
            },
          ],
        },
        {
          label: 'Commission',
          fields: [
            {
              name: 'commissionDefault',
              type: 'number',
              required: true,
              defaultValue: 10,
              min: 0,
              max: 100,
              admin: { description: '% of the sale price. [CONFIRM] your real rate before launch.' },
            },
            {
              type: 'row',
              fields: [
                { name: 'commissionNew', type: 'number', min: 0, max: 100, admin: { description: 'New sellers (empty = default)' } },
                { name: 'commissionTrusted', type: 'number', min: 0, max: 100, admin: { description: 'Trusted sellers (empty = default)' } },
              ],
            },
            {
              name: 'commissionByForm',
              type: 'array',
              admin: { description: 'Different rate for a form, e.g. rough.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'form', type: 'text', required: true },
                    { name: 'percent', type: 'number', required: true, min: 0, max: 100 },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Listings',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'naturalOnly', type: 'checkbox', defaultValue: true, label: 'Natural stones only' },
                {
                  name: 'menuShowAllTypes',
                  type: 'checkbox',
                  defaultValue: false,
                  label: 'Show all gem types in the shop menu',
                  admin: { description: 'Off: the menu lists only types that have stones on sale.' },
                },
                { name: 'allowLabCreated', type: 'checkbox', defaultValue: false, label: 'Allow clearly labeled lab-created' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'minPhotos', type: 'number', defaultValue: 3, min: 1 },
                { name: 'newSellerListingLimit', type: 'number', defaultValue: 20, min: 1 },
              ],
            },
            {
              name: 'defaultSortBoost',
              type: 'group',
              admin: { description: 'Recommended sort favors these.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'photos', type: 'number', defaultValue: 3, label: 'Real photos' },
                    { name: 'video', type: 'number', defaultValue: 3 },
                    { name: 'verifiedSeller', type: 'number', defaultValue: 2 },
                    { name: 'baltoroVerified', type: 'number', defaultValue: 4 },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Gem Guide',
          fields: [
            {
              name: 'guidePriceVisibility',
              type: 'select',
              required: true,
              defaultValue: 'hidden',
              label: 'Price guide on Gem Guide pages',
              options: [
                { value: 'public', label: 'Public' },
                { value: 'trade', label: 'Trade members only' },
                { value: 'hidden', label: 'Hidden' },
              ],
              admin: { description: 'Applies to every guide unless a guide sets its own. Hidden prices are never sent to the browser.' },
            },
            {
              name: 'marketDataMinDeals',
              type: 'number',
              required: true,
              defaultValue: 10,
              min: 3,
              label: 'Completed deals before "BALTORO market data" shows',
              admin: { description: 'The median and range per carat from our own sales appear only once this many deals exist for a gem. Never fewer than 3, so no single sale can be read off.' },
            },
          ],
        },
        {
          label: 'Messages & privacy',
          fields: [
            { name: 'maskContacts', type: 'checkbox', defaultValue: true, label: 'Mask phone numbers, emails and links until a deal is paid' },
            {
              name: 'idRetentionDays',
              type: 'number',
              defaultValue: 365,
              min: 30,
              admin: { description: 'Delete ID and business documents this many days after an application is rejected or a shop is banned. Active and suspended sellers keep theirs.' },
            },
          ],
        },
      ],
    },
  ],
}
