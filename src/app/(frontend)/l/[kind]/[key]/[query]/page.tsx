import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Listing, listingMetadata } from '@/components/catalog/Listings'
import { LISTING_KINDS, listingQueryParams, type ListingKind } from '@/lib/catalog/listing-path'

/**
 * Cacheable home of the listing pages. Visitors never see this address: the proxy
 * (src/proxy.ts) sends /collection, /gems/…, /color/…, /form/… and /origin/… here with
 * their filters in the path. Each combination is built on its first visit, then served
 * from the cache and refreshed when stones change (Update 02+03 A1).
 */
type Props = { params: Promise<{ kind: string; key: string; query: string }> }

export const revalidate = 300

export async function generateStaticParams() {
  return []
}

const isKind = (k: string): k is ListingKind => (LISTING_KINDS as readonly string[]).includes(k)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind, key } = await params
  return isKind(kind) ? listingMetadata(kind, key) : {}
}

export default async function ListingPage({ params }: Props) {
  const { kind, key, query } = await params
  if (!isKind(kind)) notFound()
  return <Listing kind={kind} listKey={key} query={listingQueryParams(query)} />
}
