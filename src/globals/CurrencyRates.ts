import type { GlobalConfig } from 'payload'

import { anyone, nobody } from '@/access'

/**
 * Daily exchange rates (units per 1 USD), fetched automatically.
 * Fixed overrides live in Site Settings → Buying.
 */
export const CurrencyRates: GlobalConfig = {
  slug: 'currency-rates',
  label: 'Currency rates',
  admin: {
    group: 'System',
    description: 'Updated automatically once a day. To fix a rate yourself, use Site Settings → Buying.',
  },
  access: { read: anyone, update: nobody },
  fields: [
    { name: 'rates', type: 'json', admin: { readOnly: true } },
    { name: 'fetchedAt', type: 'date', admin: { readOnly: true } },
    { name: 'source', type: 'text', admin: { readOnly: true } },
  ],
}
