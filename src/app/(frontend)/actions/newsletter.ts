'use server'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { z } from 'zod'

export type SubscribeState = { status: 'idle' | 'ok' | 'error'; message: string }

const schema = z.object({
  email: z.email('Enter a valid email address.').max(200),
  // Hidden field: people never fill it in, simple bots do
  website: z.string().max(0).optional(),
})

/** "New arrivals, first look" sign-up. Rate limits and Turnstile come with Phase 4. */
export async function subscribe(_prev: SubscribeState, form: FormData): Promise<SubscribeState> {
  const parsed = schema.safeParse({
    email: String(form.get('email') ?? '').trim().toLowerCase(),
    website: String(form.get('website') ?? ''),
  })
  if (!parsed.success) {
    // A filled hidden field gets the same calm answer as success, so bots learn nothing
    if (parsed.error.issues.some((i) => i.path[0] === 'website')) {
      return { status: 'ok', message: 'Thank you. Please check your inbox to confirm.' }
    }
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Please check your email address.' }
  }

  const payload = await getPayload({ config: configPromise })
  const existing = await payload.find({
    collection: 'subscribers',
    where: { email: { equals: parsed.data.email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (!existing.docs[0]) {
    await payload.create({
      collection: 'subscribers',
      overrideAccess: true,
      data: { email: parsed.data.email, status: 'pending', source: 'home' },
    })
  }
  // Same answer either way: never reveal whether an address is already on the list
  return { status: 'ok', message: 'Thank you. Please check your inbox to confirm.' }
}
