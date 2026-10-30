import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CollectionView } from '@/components/catalog/CollectionView'
import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { parseFilters } from '@/lib/catalog/filters'

type Props = {
  params: Promise<{ form: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const INTROS: Record<string, string> = {
  faceted: 'Cut and polished stones, ready to set. Dimensions in millimeters, weights to two decimals.',
  cabochon: 'Smooth, domed stones that show their color in a single sweep of light.',
  rough: 'Uncut material for cutters and collectors, sold by the piece, the gram or the lot.',
  specimen: 'Crystals and mineral specimens, often still on the rock they grew in.',
  parcel: 'Calibrated parcels and lots for jewelers and manufacturers.',
  bead: 'Strands and loose beads, priced by the strand or the lot.',
  carving: 'Carved stones and objects.',
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).form
  const f = STONE_FORMS.find((x) => x.slug === slug)
  if (!f) return {}
  return { title: f.plural, description: INTROS[f.value], alternates: { canonical: `/form/${f.slug}` } }
}

export default async function FormPage({ params, searchParams }: Props) {
  const slug = (await params).form
  const f = STONE_FORMS.find((x) => x.slug === slug)
  if (!f) notFound()
  const fixed = { form: [f.value as string] }
  const filters = { ...parseFilters(await searchParams), ...fixed }
  return (
    <CollectionView
      filters={filters}
      fixed={fixed}
      basePath={`/form/${f.slug}`}
      title={f.plural}
      intro={INTROS[f.value]}
    />
  )
}
