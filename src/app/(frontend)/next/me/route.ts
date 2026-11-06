import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import { readCart } from '@/lib/cart'
import { currentUser } from '@/lib/security'

/** Tiny, never-cached session summary for the header (keeps public pages static). */
export async function GET() {
  const [user, cart, head] = await Promise.all([currentUser(), readCart(), headers()])
  // Country from the visitor's connection (Vercel), only to preselect the shipping estimate (E1)
  const country = head.get('x-vercel-ip-country')?.toUpperCase().slice(0, 2) || null
  let unread = 0
  if (user) {
    const payload = await getPayload({ config: configPromise })
    unread = (
      await payload.count({
        collection: 'notifications',
        overrideAccess: false,
        user: { ...user, collection: 'users' },
        where: { readAt: { exists: false } },
      })
    ).totalDocs
  }
  return NextResponse.json(
    {
      signedIn: Boolean(user),
      name: user?.name ?? null,
      currency: user?.displayCurrency ?? null,
      cartCount: cart.length,
      unread,
      wishlist: (user?.wishlist ?? []).map((w) => (typeof w === 'object' ? w.id : w)),
      country: country && /^[A-Z]{2}$/.test(country) ? country : null,
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
