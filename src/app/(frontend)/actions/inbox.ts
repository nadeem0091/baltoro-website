'use server'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { z } from 'zod'

import type { FormState } from '@/lib/forms'
import { MAX_PHOTO, PHOTO_TYPES, submitContact, submitSellOffer, submitViewing, type PhotoFile } from '@/lib/inbox'
import { clientIp, currentUser, rateLimit, verifyTurnstile } from '@/lib/security'

const payloadP = () => getPayload({ config: configPromise })
const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => v || undefined)
const str = (form: FormData, k: string) => (form.get(k) === null ? undefined : String(form.get(k)))

/** Every public form: hidden bot field, rate limit per connection, then Turnstile. */
async function guard(form: FormData, key: string, max: number): Promise<string | null> {
  if (String(form.get('website') ?? '')) return 'ok-silent'
  const payload = await payloadP()
  const ip = await clientIp()
  if (!(await rateLimit(payload, `${key}:${ip}`, max, 3600))) return 'Too many messages from this connection. Please try again in an hour, or write to us on WhatsApp.'
  if (!(await verifyTurnstile(String(form.get('cf-turnstile-response') ?? ''), ip))) return 'Please complete the security check.'
  return null
}

export async function sendContact(_: FormState, form: FormData): Promise<FormState> {
  const blocked = await guard(form, 'contact', 8)
  if (blocked === 'ok-silent') return { status: 'ok', message: 'Thank you. We will reply soon.' }
  if (blocked) return { status: 'error', message: blocked }
  const parsed = z
    .object({
      name: z.string().trim().min(2, 'Please enter your name.').max(120),
      email: z.email('Enter a valid email address.').max(200),
      phone: opt(40),
      country: opt(80),
      subject: z.string().trim().min(2, 'Please choose a subject.').max(140),
      message: z.string().trim().min(10, 'Please write a little more.').max(5000),
      stones: opt(200),
    })
    .safeParse({
      name: str(form, 'name'),
      email: String(form.get('email') ?? '').trim().toLowerCase(),
      phone: str(form, 'phone'),
      country: str(form, 'country'),
      subject: str(form, 'subject'),
      message: str(form, 'message'),
      stones: str(form, 'stones'),
    })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  await submitContact(await payloadP(), parsed.data, await currentUser())
  return { status: 'ok', message: 'Thank you. Your message is with BALTORO. We usually reply within a day.' }
}

export async function requestViewing(_: FormState, form: FormData): Promise<FormState> {
  const blocked = await guard(form, 'viewing', 6)
  if (blocked === 'ok-silent') return { status: 'ok', message: 'Thank you. We will confirm a time with you.' }
  if (blocked) return { status: 'error', message: blocked }
  const slots = form
    .getAll('slot')
    .map(String)
    .filter((s) => s && !Number.isNaN(Date.parse(s)))
  const parsed = z
    .object({
      name: z.string().trim().min(2, 'Please enter your name.').max(120),
      email: z.email('Enter a valid email address.').max(200),
      phone: z.string().trim().min(7, 'Enter your phone or WhatsApp number.').max(40),
      country: opt(80),
      platform: z.enum(['whatsapp', 'zoom', 'google-meet'], { message: 'Choose how you would like to meet.' }),
      timezone: z.string().trim().min(2).max(80),
      slots: z
        .array(z.string())
        .min(1, 'Choose at least one time that suits you.')
        .max(3)
        .refine((a) => a.every((s) => Date.parse(s) > Date.now()), 'Please choose times in the future.'),
      stones: opt(200),
      message: opt(3000),
    })
    .safeParse({
      name: str(form, 'name'),
      email: String(form.get('email') ?? '').trim().toLowerCase(),
      phone: str(form, 'phone'),
      country: str(form, 'country'),
      platform: str(form, 'platform'),
      timezone: str(form, 'timezone') ?? 'UTC',
      slots,
      stones: str(form, 'stones'),
      message: str(form, 'message'),
    })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  await submitViewing(await payloadP(), { ...parsed.data, slots: parsed.data.slots.map((s) => new Date(s).toISOString()) }, await currentUser())
  return { status: 'ok', message: 'Thank you. We will confirm one of your times by email or WhatsApp.' }
}

export async function offerToBaltoro(_: FormState, form: FormData): Promise<FormState> {
  const blocked = await guard(form, 'sell-offer', 5)
  if (blocked === 'ok-silent') return { status: 'ok', message: 'Thank you. BALTORO will look at your stones and reply.' }
  if (blocked) return { status: 'error', message: blocked }
  const parsed = z
    .object({
      name: z.string().trim().min(2, 'Please enter your name.').max(120),
      phone: z.string().trim().min(7, 'Enter your WhatsApp or phone number.').max(40),
      email: z.union([z.literal(''), z.email('Enter a valid email address, or leave it empty.')]).optional().transform((v) => v || undefined),
      country: opt(80),
      region: opt(120),
      gemType: z.coerce.number().int().positive().optional(),
      gemOther: opt(80),
      form: opt(40),
      weight: opt(80),
      quantity: opt(80),
      askingPrice: opt(80),
      notes: opt(3000),
      videoLink: z.union([z.literal(''), z.url('The video link must start with https://').startsWith('https://')]).optional().transform((v) => v || undefined),
      consent: z.literal('on', { message: 'Please tick the box so we may contact you about your stones.' }),
    })
    .safeParse({
      name: str(form, 'name'),
      phone: str(form, 'phone'),
      email: String(form.get('email') ?? '').trim().toLowerCase(),
      country: str(form, 'country'),
      region: str(form, 'region'),
      gemType: form.get('gemType') ? form.get('gemType') : undefined,
      gemOther: str(form, 'gemOther'),
      form: str(form, 'form'),
      weight: str(form, 'weight'),
      quantity: str(form, 'quantity'),
      askingPrice: str(form, 'askingPrice'),
      notes: str(form, 'notes'),
      videoLink: String(form.get('videoLink') ?? '').trim(),
      consent: form.get('consent'),
    })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  const photos: PhotoFile[] = []
  for (const f of form.getAll('photos')) {
    if (!(f instanceof File) || !f.size) continue
    if (!PHOTO_TYPES.includes(f.type)) return { status: 'error', message: 'Photos must be JPG, PNG or HEIC.' }
    if (f.size > MAX_PHOTO) return { status: 'error', message: 'Each photo must be under 8 MB.' }
    photos.push({ data: Buffer.from(await f.arrayBuffer()), mimetype: f.type, name: f.name, size: f.size })
  }
  const { consent: _consent, ...data } = parsed.data
  await submitSellOffer(await payloadP(), data, photos, await currentUser())
  return { status: 'ok', message: 'Thank you. BALTORO will look at your stones and reply on WhatsApp or by email, usually within a few days.' }
}
