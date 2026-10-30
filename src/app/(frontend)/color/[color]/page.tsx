import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CollectionView } from '@/components/catalog/CollectionView'
import { colorFamily } from '@/domain/colors'
import { parseFilters } from '@/lib/catalog/filters'

type Props = {
  params: Promise<{ color: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = colorFamily((await params).color)
  if (!c) return {}
  return {
    title: `${c.label} gemstones`,
    description: `${c.label} gemstones from BALTORO and verified sellers, with every treatment disclosed.`,
    alternates: { canonical: `/color/${c.value}` },
  }
}

export default async function ColorPage({ params, searchParams }: Props) {
  const c = colorFamily((await params).color)
  if (!c) notFound()
  const fixed = { color: [c.value as string] }
  const filters = { ...parseFilters(await searchParams), ...fixed }
  return (
    <CollectionView
      filters={filters}
      fixed={fixed}
      basePath={`/color/${c.value}`}
      title={`${c.label} gemstones`}
      aside={
        <div aria-hidden className="h-20 w-full" style={{ background: `linear-gradient(90deg, transparent, ${c.hex})` }} />
      }
    />
  )
}
