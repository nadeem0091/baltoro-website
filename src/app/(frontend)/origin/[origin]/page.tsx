import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CollectionView } from '@/components/catalog/CollectionView'
import { parseFilters } from '@/lib/catalog/filters'
import { getOriginBySlug } from '@/lib/catalog/landing'

type Props = {
  params: Promise<{ origin: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = await getOriginBySlug((await params).origin)
  if (!o) return {}
  return {
    title: `Gemstones from ${o.name}`,
    description: `Gemstones from ${o.name}${o.region ? `, ${o.region}` : ''}.`,
    alternates: { canonical: `/origin/${o.slug}` },
  }
}

export default async function OriginPage({ params, searchParams }: Props) {
  const o = await getOriginBySlug((await params).origin)
  if (!o) notFound()
  const fixed = { origin: [o.slug] }
  const filters = { ...parseFilters(await searchParams), ...fixed }
  return (
    <CollectionView
      filters={filters}
      fixed={fixed}
      basePath={`/origin/${o.slug}`}
      title={o.name}
      intro={o.story || [o.region, o.country].filter(Boolean).join(', ')}
    />
  )
}
