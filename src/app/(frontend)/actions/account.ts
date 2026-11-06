'use server'

import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { z } from 'zod'

import { DISPLAY_CURRENCIES } from '@/domain/money'
import { CodeError, redeemCode, sendCode } from '@/lib/auth/email-code'
import { addressSchema, type FormState } from '@/lib/forms'
import {
  clearSessionCookie,
  clientIp,
  currentUser,
  rateLimit,
  setSessionCookie,
  verifyTurnstile,
} from '@/lib/security'


const payloadP = () => getPayload({ config: configPromise })

/** Only same-site relative paths, so "next" can never send people elsewhere. */
function safeNext(v: FormDataEntryValue | null) {
  const s = String(v ?? '')
  return s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/\\') ? s : '/account'
}

const password = z.string().min(10, 'Use at least 10 characters.').max(200)

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z
    .object({
      name: z.string().trim().min(2, 'Please enter your name.').max(120),
      email: z.email('Enter a valid email address.').max(200),
      password,
      terms: z.literal('on', { message: 'Please accept the terms to continue.' }),
    })
    .safeParse({
      name: form.get('name'),
      email: String(form.get('email') ?? '').trim().toLowerCase(),
      password: form.get('password'),
      terms: form.get('terms'),
    })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }

  const payload = await payloadP()
  const ip = await clientIp()
  if (!(await rateLimit(payload, `signup:${ip}`, 5, 3600)))
    return { status: 'error', message: 'Too many sign-ups from this connection. Please try again in an hour.' }
  if (!(await verifyTurnstile(String(form.get('cf-turnstile-response') ?? ''), ip)))
    return { status: 'error', message: 'Please complete the security check.' }

  const exists = await payload.count({ collection: 'users', where: { email: { equals: parsed.data.email } }, overrideAccess: true })
  if (!exists.totalDocs) {
    await payload.create({
      collection: 'users',
      overrideAccess: false, // public sign-up: roles stay "buyer"
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        roles: ['buyer'],
        accountStatus: 'active',
      },
    })
  }
  // Same answer whether or not the email already had an account
  return { status: 'ok', message: 'Almost there. We sent a confirmation link to your email address.' }
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const pw = String(form.get('password') ?? '')
  if (!email || !pw) return { status: 'error', message: 'Enter your email and password.' }
  const payload = await payloadP()
  const ip = await clientIp()
  if (!(await rateLimit(payload, `login:${ip}`, 20, 900)) || !(await rateLimit(payload, `login:${email}`, 8, 900)))
    return { status: 'error', message: 'Too many attempts. Please wait 15 minutes and try again.' }
  try {
    const result = await payload.login({ collection: 'users', data: { email, password: pw } })
    if (!result.token) return { status: 'error', message: 'Sign-in failed. Please try again.' }
    await setSessionCookie(result.token, result.exp)
  } catch (e) {
    const name = (e as Error).name
    if (name === 'UnverifiedEmail')
      return { status: 'error', message: 'Please confirm your email first. Check your inbox for the link.' }
    if (name === 'LockedAuth') return { status: 'error', message: 'Too many attempts. This account is locked for 15 minutes.' }
    return { status: 'error', message: 'That email and password do not match.' }
  }
  redirect(safeNext(form.get('next')))
}

/** Step 1 of "sign in with an email code" (E5): sends a 6-digit code. */
export async function sendSignInCode(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  if (!z.email().max(200).safeParse(email).success) return { status: 'error', message: 'Enter a valid email address.' }
  const payload = await payloadP()
  const ip = await clientIp()
  if (!(await rateLimit(payload, `code:${email}`, 5, 3600)) || !(await rateLimit(payload, `code-ip:${ip}`, 20, 3600)))
    return { status: 'error', message: 'Too many codes asked for. Please try again in an hour.' }
  if (!(await verifyTurnstile(String(form.get('cf-turnstile-response') ?? ''), ip)))
    return { status: 'error', message: 'Please complete the security check.' }
  try {
    await sendCode(payload, email)
  } catch (e) {
    payload.logger.error(e)
    return { status: 'error', message: 'The email could not be sent. Please try again in a minute.' }
  }
  return { status: 'ok', message: email, fields: { email } }
}

/** Step 2: checks the code, creates the account if new, signs in. */
export async function signInWithCode(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const code = String(form.get('code') ?? '')
  const name = String(form.get('name') ?? '')
  if (!z.email().safeParse(email).success) return { status: 'error', message: 'Start again with your email address.' }
  const payload = await payloadP()
  const ip = await clientIp()
  if (!(await rateLimit(payload, `code-try:${ip}`, 30, 900)))
    return { status: 'error', message: 'Too many tries. Please wait 15 minutes.', fields: { email } }
  try {
    const { token, exp } = await redeemCode(payload, { email, code, name })
    await setSessionCookie(token, exp)
  } catch (e) {
    if (e instanceof CodeError) return { status: 'error', message: e.message, fields: { email } }
    payload.logger.error(e)
    return { status: 'error', message: 'Sign-in failed. Please try again.', fields: { email } }
  }
  redirect(safeNext(form.get('next')))
}

export async function signOut() {
  await clearSessionCookie()
  redirect('/')
}

export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const ok = z.email().safeParse(email).success
  if (!ok) return { status: 'error', message: 'Enter a valid email address.' }
  const payload = await payloadP()
  const ip = await clientIp()
  if (!(await rateLimit(payload, `forgot:${email}`, 3, 3600)) || !(await rateLimit(payload, `forgot-ip:${ip}`, 10, 3600)))
    return { status: 'error', message: 'Too many requests. Please try again later.' }
  if (!(await verifyTurnstile(String(form.get('cf-turnstile-response') ?? ''), ip)))
    return { status: 'error', message: 'Please complete the security check.' }
  try {
    await payload.forgotPassword({ collection: 'users', data: { email }, disableEmail: false })
  } catch {
    // Never reveal whether the address has an account
  }
  return { status: 'ok', message: 'If that email has an account, a reset link is on its way.' }
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({ token: z.string().min(10), password }).safeParse({ token: form.get('token'), password: form.get('password') })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  const payload = await payloadP()
  try {
    const result = await payload.resetPassword({ collection: 'users', data: parsed.data, overrideAccess: true })
    if (result.token) await setSessionCookie(result.token)
  } catch {
    return { status: 'error', message: 'This link has expired or was already used. Please ask for a new one.' }
  }
  redirect('/account')
}

async function requireUser(next = '/account') {
  const user = await currentUser()
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent(next)}`)
  return user
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser('/account/settings')
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(120),
      phone: z.string().trim().max(40).regex(/^[+\d\s()-]*$/, 'Use digits, spaces and + only.'),
      displayCurrency: z.enum(DISPLAY_CURRENCIES),
    })
    .safeParse({ name: form.get('name'), phone: form.get('phone') ?? '', displayCurrency: form.get('displayCurrency') })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  const payload = await payloadP()
  await payload.update({ collection: 'users', id: user.id, data: parsed.data, overrideAccess: false, user })
  revalidatePath('/account', 'layout')
  return { status: 'ok', message: 'Saved.' }
}

export async function saveAddress(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser('/account/settings')
  const parsed = addressSchema.safeParse(Object.fromEntries(form))
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  const payload = await payloadP()
  const addresses = [...(user.addresses ?? []), { ...parsed.data, isDefault: !(user.addresses ?? []).length }]
  await payload.update({ collection: 'users', id: user.id, data: { addresses: addresses.slice(0, 10) }, overrideAccess: false, user })
  revalidatePath('/account', 'layout')
  return { status: 'ok', message: 'Address saved.' }
}

export async function removeAddress(form: FormData) {
  const user = await requireUser('/account/settings')
  const id = String(form.get('id') ?? '')
  const payload = await payloadP()
  await payload.update({
    collection: 'users',
    id: user.id,
    data: { addresses: (user.addresses ?? []).filter((a) => a.id !== id) },
    overrideAccess: false,
    user,
  })
  revalidatePath('/account', 'layout')
}

/** Save / unsave a stone. Works from any page; signs people in first if needed. */
export async function toggleWishlist(form: FormData) {
  const sku = String(form.get('sku') ?? '')
  const back = safeNext(form.get('back'))
  const user = await requireUser(back)
  const payload = await payloadP()
  const stone = await payload.find({ collection: 'stones', where: { sku: { equals: sku } }, limit: 1, depth: 0, overrideAccess: false })
  const id = stone.docs[0]?.id
  if (!id) redirect(back)
  const current = (user.wishlist ?? []).map((w) => (typeof w === 'object' ? w.id : w))
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id].slice(-200)
  await payload.update({ collection: 'users', id: user.id, data: { wishlist: next }, overrideAccess: false, user })
  revalidatePath('/account/wishlist')
  redirect(back)
}

export async function saveSearch(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser('/collection')
  const name = String(form.get('name') ?? '').trim().slice(0, 80) || 'My search'
  const query = String(form.get('query') ?? '').replace(/^\?/, '').slice(0, 600)
  const payload = await payloadP()
  const { totalDocs } = await payload.count({ collection: 'saved-searches', where: { user: { equals: user.id } }, overrideAccess: true })
  if (totalDocs >= 20) return { status: 'error', message: 'You can keep up to 20 saved searches.' }
  await payload.create({ collection: 'saved-searches', overrideAccess: true, data: { user: user.id, name, query, active: true } })
  revalidatePath('/account/searches')
  return { status: 'ok', message: 'Saved. We will email you when a matching stone is listed.' }
}

export async function deleteSearch(form: FormData) {
  const user = await requireUser('/account/searches')
  const payload = await payloadP()
  await payload.delete({
    collection: 'saved-searches',
    where: { and: [{ id: { equals: Number(form.get('id')) } }, { user: { equals: user.id } }] },
    overrideAccess: true,
  })
  revalidatePath('/account/searches')
}

export async function markNotificationsRead() {
  const user = await requireUser('/account/notifications')
  const payload = await payloadP()
  await payload.update({
    collection: 'notifications',
    where: { and: [{ user: { equals: user.id } }, { readAt: { exists: false } }] },
    data: { readAt: new Date().toISOString() },
    overrideAccess: true,
  })
  revalidatePath('/account', 'layout')
}
