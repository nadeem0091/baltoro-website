import { NextResponse } from 'next/server'

import { isStaffUser, isTradeUser } from '@/access'
import { getGuidePricesFor } from '@/lib/guide'
import { currentUser } from '@/lib/security'

const NO_STORE = { 'Cache-Control': 'private, no-store' }

/**
 * Price rows of one published guide, for a signed-in trade member or staff (F2 "Trade members
 * only"). The rows are read with the visitor's own permissions, so the collection's field
 * access decides: a Hidden price guide returns nothing even to trade members.
 */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('slug') ?? ''
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return NextResponse.json({ error: 'Unknown guide' }, { status: 400, headers: NO_STORE })
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: 'Sign in as a trade member' }, { status: 401, headers: NO_STORE })
  const u = { ...user, collection: 'users' as const }
  if (!isTradeUser(u) && !isStaffUser(u)) return NextResponse.json({ error: 'Trade members only' }, { status: 403, headers: NO_STORE })
  const rows = await getGuidePricesFor(slug, u as never)
  if (!rows) return NextResponse.json({ error: 'Trade members only' }, { status: 403, headers: NO_STORE })
  return NextResponse.json({ rows }, { headers: NO_STORE })
}
