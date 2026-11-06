import type { CollectionConfig } from 'payload'

import { nobody } from '@/access'

/**
 * One-time sign-in codes sent by email (Update 02+03 E5). Only a hash of the code is kept,
 * for 10 minutes and 5 tries. Nobody can read or change these through the API or admin;
 * only the server code in src/lib/auth/email-code.ts uses them.
 */
export const LoginCodes: CollectionConfig = {
  slug: 'login-codes',
  admin: { hidden: true },
  access: { read: nobody, create: nobody, update: nobody, delete: nobody },
  fields: [
    { name: 'email', type: 'text', required: true, index: true },
    { name: 'codeHash', type: 'text', required: true },
    { name: 'expiresAt', type: 'date', required: true, index: true },
    { name: 'attempts', type: 'number', defaultValue: 0 },
  ],
  timestamps: true,
}
