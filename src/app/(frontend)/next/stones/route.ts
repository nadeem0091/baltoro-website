import { NextResponse } from 'next/server'

import { getStoneCardsBySlugs } from '@/lib/catalog/stone'

/** Public card data for "recently viewed". Same safe view as every listing page. */
export async function GET(req: Request) {
  const slugs = (new URL(req.url).searchParams.get('slugs') ?? '').split(',')
  const stones = await getStoneCardsBySlugs(slugs)
  return NextResponse.json(stones, { headers: { 'Cache-Control': 'public, max-age=60' } })
}
