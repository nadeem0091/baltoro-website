import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CollectionView } from '@/components/catalog/CollectionView'
import { parseFilters } from '@/lib/catalog/filters'
import { getGemTypeBySlug } from '@/lib/catalog/landing'

type Props = {
  params: Promise<{ gem: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const gem = await getGemTypeBySlug((await params).gem)
  if (!gem) return {}
  return {
    title: gem.name,
    description: gem.summary ?? `${gem.name} from BALTORO and verified sellers, with every treatment disclosed.`,
    alternates: { canonical: `/gems/${gem.slug}` },
  }
}

export default async function GemPage({ params, searchParams }: Props) {
  const gem = await getGemTypeBySlug((await params).gem)
  if (!gem) notFound()
  const fixed = { gem: [gem.slug] }
  const filters = { ...parseFilters(await searchParams), ...fixed }
  const facts = [
    gem.mohs ? { label: 'Hardness', value: `${gem.mohs} Mohs` } : null,
    gem.birthstone ? { label: 'Birthstone', value: gem.birthstone } : null,
  ].filter((f): f is { label: string; value: string } => f !== null)

  return (
    <CollectionView
      filters={filters}
      fixed={fixed}
      basePath={`/gems/${gem.slug}`}
      title={gem.name}
      intro={gem.summary ?? undefined}
      aside={
        facts.length ? (
          <dl className="grid grid-cols-2 gap-6 border-s ps-6" style={{ borderColor: gem.color }}>
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="label text-mist">{f.label}</dt>
                <dd className="data mt-2 text-ivory">{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null
      }
    />
  )
}
