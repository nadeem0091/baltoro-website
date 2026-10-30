'use server'

import configPromise from '@payload-config'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import { z } from 'zod'

import { newsletterConfirmEmail } from '@/lib/email/templates'
import { clientIp, rateLimit, verifyTurnstile } from '@/lib/security'

export type SubscribeState = { status: 'idle' | 'ok' | 'error'; message: string }

const schema = z.object({
  email: z.email('Enter a valid email address.').max(200),
  // Hidden field: people never fill it in, simple bots do
  website: z.string().max(0).optional(),
})

const THANKS: SubscribeState = { status: 'ok', message: 'Thank you. Please check your inbox to confirm.' }

/** "New arrivals, first look" sign-up with double opt-in (spec 13: rate limits, Turnstile). */
export async function subscribe(_prev: SubscribeState, form: FormData): Promise<SubscribeState> {
  const parsed = schema.safeParse({
    email: String(form.get('email') ?? '').trim().toLowerCase(),
    website: String(form.get('website') ?? ''),
  })
  if (!parsed.success) {
    // A filled hidden field gets the same calm answer as success, so bots learn nothing
    if (parsed.error.issues.some((i) => i.path[0] === 'website')) return THANKS
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Please check your email address.' }
  }

  const payload = await getPayload({ config: configPromise })
  const ip = await clientIp()
  if (!(await rateLimit(payload, `newsletter:${ip}`, 5, 3600)))
    return { status: 'error', message: 'Too many sign-ups from this connection. Please try again later.' }
  if (!(await verifyTurnstile(String(form.get('cf-turnstile-response') ?? ''), ip)))
    return { status: 'error', message: 'Please complete the security check.' }

  const existing = await payload.find({
    collection: 'subscribers',
    where: { email: { equals: parsed.data.email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const current = existing.docs[0]
  if (current?.status === 'subscribed') return THANKS
  const token = randomBytes(24).toString('base64url')
  if (current) {
    await payload.update({ collection: 'subscribers', id: current.id, data: { token, status: 'pending' }, overrideAccess: true })
  } else {
    await payload.create({
      collection: 'subscribers',
      overrideAccess: true,
      data: { email: parsed.data.email, status: 'pending', source: 'home', token },
    })
  }
  try {
    await payload.sendEmail({
      to: parsed.data.email,
      subject: 'Confirm: new arrivals from BALTORO',
      html: newsletterConfirmEmail({ token }),
    })
  } catch (e) {
    payload.logger.warn(`Newsletter confirmation email failed: ${(e as Error).message}`)
  }
  // Same answer either way: never reveal whether an address is already on the list
  return THANKS
}
