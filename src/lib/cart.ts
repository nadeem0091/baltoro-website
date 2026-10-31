import 'server-only'

import { cookies } from 'next/headers'

export const CART_COOKIE = 'baltoro-cart'

/** The bag holds stone ids only; prices are always read fresh on the server. */
export async function readCart(): Promise<number[]> {
  try {
    const raw = JSON.parse((await cookies()).get(CART_COOKIE)?.value ?? '[]')
    return Array.isArray(raw) ? raw.filter((n) => Number.isInteger(n)).slice(0, 30) : []
  } catch {
    return []
  }
}

export async function writeCart(ids: number[]) {
  ;(await cookies()).set(CART_COOKIE, JSON.stringify([...new Set(ids)].slice(0, 30)), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })
}

export const QUOTE_COOKIE = 'baltoro-quote'

/** The trade quote list (spec 10): stone ids only, like the bag. */
export async function readQuoteList(): Promise<number[]> {
  try {
    const raw = JSON.parse((await cookies()).get(QUOTE_COOKIE)?.value ?? '[]')
    return Array.isArray(raw) ? raw.filter((n) => Number.isInteger(n)).slice(0, 40) : []
  } catch {
    return []
  }
}

export async function writeQuoteList(ids: number[]) {
  ;(await cookies()).set(QUOTE_COOKIE, JSON.stringify([...new Set(ids)].slice(0, 40)), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })
}
