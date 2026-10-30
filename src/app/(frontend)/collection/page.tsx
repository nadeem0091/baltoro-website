import type { Metadata } from 'next'

import { CollectionView } from '@/components/catalog/CollectionView'
import { parseFilters } from '@/lib/catalog/filters'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export const metadata: Metadata = {
  title: 'The Collection',
  description:
    'Faceted stones, cabochons, rough, specimens, parcels, beads and carvings from BALTORO and verified sellers. Every treatment disclosed.',
  alternates: { canonical: '/collection' },
}

export default async function CollectionPage({ searchParams }: Props) {
  const filters = parseFilters(await searchParams)
  return (
    <CollectionView
      filters={filters}
      basePath="/collection"
      title="The Collection"
      intro="Stones from BALTORO and verified sellers. Every listing discloses its treatment; every purchase is protected by Secure Deal."
    />
  )
}
