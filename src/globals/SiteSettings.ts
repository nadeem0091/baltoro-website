import type { GlobalConfig } from 'payload'

import { anyone, ownerOnly } from '@/access'
import { DISPLAY_CURRENCIES } from '@/domain/money'
import { revalidateGlobal } from './revalidate'

/**
 * Everything about the brand and contacts that must change without code.
 * Placeholders marked [ADD] are for the owner to fill in; never invent facts.
 */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: { group: 'Settings' },
  access: { read: anyone, update: ownerOnly },
  hooks: { afterChange: [revalidateGlobal('site-settings')] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand',
          fields: [
            { name: 'brandName', type: 'text', required: true, defaultValue: 'BALTORO' },
            { name: 'descriptor', type: 'text', required: true, defaultValue: 'Fine & Wholesale Gemstones' },
            { name: 'tagline', type: 'text', required: true, defaultValue: 'Born where the mountains meet.' },
            {
              name: 'heroIntro',
              type: 'textarea',
              defaultValue:
                'Fine and wholesale gemstones from Gilgit-Baltistan, and a trusted marketplace for verified sellers worldwide.',
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Optional. Leave empty to use the built-in BALTORO wordmark.' },
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'whatsapp',
                  type: 'text',
                  admin: { description: 'International format, digits only, e.g. 923001234567' },
                },
                { name: 'phone', type: 'text' },
              ],
            },
            { name: 'email', type: 'email' },
            { name: 'address', type: 'textarea' },
            {
              name: 'whatsappChannel',
              type: 'text',
              admin: { description: 'Link to your WhatsApp channel (optional)' },
            },
            {
              name: 'socials',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'network',
                      type: 'select',
                      required: true,
                      options: ['Instagram', 'Facebook', 'YouTube', 'TikTok', 'LinkedIn', 'X', 'Pinterest'].map(
                        (n) => ({ label: n, value: n.toLowerCase() }),
                      ),
                    },
                    { name: 'url', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Announcement & trust',
          fields: [
            {
              name: 'announcement',
              type: 'group',
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: true },
                {
                  name: 'text',
                  type: 'text',
                  defaultValue: 'Secure Deal buyer protection · Insured worldwide shipping',
                },
                {
                  name: 'shortText',
                  type: 'text',
                  label: 'Text on phones (optional)',
                  admin: { description: 'A shorter line for small screens. Empty: phones show the text up to the first "·".' },
                },
                { name: 'link', type: 'text' },
              ],
            },
            {
              name: 'trustLine',
              type: 'array',
              admin: {
                description: 'Short promises shown under the hero. Confirm each one is true before launch.',
              },
              defaultValue: [
                { text: 'Verified sellers only' },
                { text: 'Secure Deal buyer protection' },
                { text: 'Every treatment disclosed' },
                { text: 'Insured worldwide shipping' },
              ],
              fields: [{ name: 'text', type: 'text', required: true }],
            },
          ],
        },
        {
          label: 'Buying',
          fields: [
            {
              name: 'paymentMethods',
              type: 'textarea',
              admin: { description: 'Shown on the "How to pay" page. [ADD] bank, Payoneer, JazzCash details.' },
            },
            { name: 'shippingInfo', type: 'textarea' },
            {
              name: 'defaultCurrency',
              type: 'select',
              defaultValue: 'USD',
              options: DISPLAY_CURRENCIES.map((c) => ({ label: c, value: c })),
            },
            {
              name: 'currencyOverrides',
              type: 'array',
              admin: { description: 'Optional fixed rates (1 USD = …). Otherwise daily rates are used.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'currency',
                      type: 'select',
                      required: true,
                      options: DISPLAY_CURRENCIES.map((c) => ({ label: c, value: c })),
                    },
                    { name: 'perUsd', type: 'number', required: true, min: 0 },
                  ],
                },
              ],
            },
            {
              name: 'watermark',
              type: 'checkbox',
              defaultValue: false,
              label: 'Add a subtle BALTORO watermark to listing photos',
            },
          ],
        },
        {
          label: 'Home hero',
          fields: [
            {
              name: 'heroMode',
              type: 'select',
              defaultValue: 'gem',
              options: [
                { label: '3D living gem', value: 'gem' },
                { label: 'Full-screen video', value: 'video' },
              ],
            },
            {
              name: 'heroVideo',
              type: 'upload',
              relationTo: 'media',
              admin: { condition: (_, s) => s?.heroMode === 'video' },
            },
          ],
        },
      ],
    },
  ],
}
