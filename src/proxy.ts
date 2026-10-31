import { NextResponse, type NextRequest } from 'next/server'

import { listingRewritePath } from '@/lib/catalog/listing-path'

/**
 * Listing pages keep their filters in the query (?gem=ruby&sort=newest), which Next.js
 * cannot cache. Here the query becomes part of an internal path, so every filter
 * combination is cached like a static page; the address in the browser stays the same.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const target = listingRewritePath(pathname, searchParams)
  if (!target) return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = target
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/collection', '/gems/:gem', '/color/:color', '/form/:form', '/origin/:origin'],
}
