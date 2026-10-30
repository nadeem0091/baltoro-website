import { z } from 'zod'

export type FormState = { status: 'idle' | 'ok' | 'error'; message: string; fields?: Record<string, string> }
export const idle: FormState = { status: 'idle', message: '' }

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional(),
  name: z.string().trim().min(2, 'Enter the recipient’s name.').max(120),
  line1: z.string().trim().min(3, 'Enter the street address.').max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2, 'Enter the city.').max(100),
  region: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(20).optional(),
  country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, 'Choose a country.'),
  phone: z
    .string()
    .trim()
    .min(6, 'A phone number is needed for the courier.')
    .max(40)
    .regex(/^[+\d\s()-]+$/, 'Use digits, spaces and + only.'),
})
