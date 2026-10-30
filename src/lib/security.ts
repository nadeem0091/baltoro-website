import 'server-only'

import configPromise from '@payload-config'
import { cookies, headers } from 'next/headers'
import { getPayload, type Payload } from 'payload'

import type { User } from '@/payload-types'

/** The signed-in user for this request (or null). Reads Payload's own session cookie. */
export async function currentUser(): Promise<User | null> {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  return user && user.collection === 'users' ? (user as User) : null
}

export const AUTH_COOKIE = 'payload-token'

export async function setSessionCookie(token: string, exp?: number) {
  const store = await cookies()
  store.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: exp ? new Date(exp * 1000) : undefined,
  })
}

export async function clearSessionCookie() {
  const store = await cookies()
  store.delete(AUTH_COOKIE)
}

export async function clientIp(): Promise<string> {
  const h = await headers()
  return (h.get('cf-connecting-ip') || h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || 'unknown').trim()
}

/**
 * Fixed-window rate limit stored in Postgres. Returns true when allowed.
 * Keys never contain secrets; emails are lower-cased.
 */
export async function rateLimit(payload: Payload, key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const now = Date.now()
  const found = await payload.find({ collection: 'rate-limits', where: { key: { equals: key } }, limit: 1, depth: 0, overrideAccess: true })
  const doc = found.docs[0]
  if (!doc || new Date(doc.resetAt).getTime() <= now) {
    const resetAt = new Date(now + windowSeconds * 1000).toISOString()
    if (doc) await payload.update({ collection: 'rate-limits', id: doc.id, data: { count: 1, resetAt }, overrideAccess: true })
    else {
      try {
        await payload.create({ collection: 'rate-limits', data: { key, count: 1, resetAt }, overrideAccess: true })
      } catch {
        // Another request created it at the same moment: count this one on the next call
      }
    }
    return true
  }
  if (doc.count >= limit) return false
  await payload.update({ collection: 'rate-limits', id: doc.id, data: { count: doc.count + 1 }, overrideAccess: true })
  return true
}

// Cloudflare's published test keys: always pass. Used only outside production.
const TEST_SECRET = '1x0000000000000000000000000000000AA'
export const TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA'

/** Verifies a Turnstile token server-side. In production the real secret is required. */
export async function verifyTurnstile(token: string | null | undefined, ip?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY || (process.env.NODE_ENV !== 'production' ? TEST_SECRET : '')
  if (!secret) {
    console.error('TURNSTILE_SECRET_KEY is not set: refusing form submissions')
    return false
  }
  if (!token) return false
  try {
    const body = new URLSearchParams({ secret, response: token })
    if (ip && ip !== 'unknown') body.set('remoteip', ip)
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(10_000),
    })
    const data = (await res.json()) as { success?: boolean }
    return Boolean(data.success)
  } catch {
    return false
  }
}
