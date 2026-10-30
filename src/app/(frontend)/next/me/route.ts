import configPromise from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import { readCart } from '@/lib/cart'
import { currentUser } from '@/lib/security'

/** Tiny, never-cached session summary for the header (keeps public pages static). */
export async function GET() {
  const [user, cart] = await Promise.all([currentUser(), readCart()])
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
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
