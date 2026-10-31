import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CollectionView } from '@/components/catalog/CollectionView'
import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { colorFamily } from '@/domain/colors'
import { parseFilters } from '@/lib/catalog/filters'
import { getGemTypeBySlug, getOriginBySlug } from '@/lib/catalog/landing'
import type { ListingKind } from '@/lib/catalog/listing-path'

/**
 * The listing pages: /collection, /gems/[gem], /color/[color], /form/[form], /origin/[origin].
 * They are rendered by the cacheable route /l/[kind]/[key]/[query] (see listing-path.ts).
 */

const FORM_INTROS: Record<string, string> = {
  faceted: 'Cut and polished stones, ready to set. Dimensions in millimeters, weights to two decimals.',
  cabochon: 'Smooth, domed stones that show their color in a single sweep of light.',
  rough: 'Uncut material for cutters and collectors, sold by the piece, the gram or the lot.',
  specimen: 'Crystals and mineral specimens, often still on the rock they grew in.',
  parcel: 'Calibrated parcels and lots for jewelers and manufacturers.',
  bead: 'Strands and loose beads, priced by the strand or the lot.',
  carving: 'Carved stones and objects.',
}

export async function listingMetadata(kind: ListingKind, key: string): Promise<Metadata> {
  switch (kind) {
    case 'collection':
      return {
        title: 'The Collection',
        description:
          'Faceted stones, cabochons, rough, specimens, parcels, beads and carvings from BALTORO and verified sellers. Every treatment disclosed.',
        alternates: { canonical: '/collection' },
      }
    case 'gem': {
      const gem = await getGemTypeBySlug(key)
      if (!gem) return {}
      return {
        title: gem.name,
        description: gem.summary ?? `${gem.name} from BALTORO and verified sellers, with every treatment disclosed.`,
        alternates: { canonical: `/gems/${gem.slug}` },
      }
    }
    case 'color': {
      const c = colorFamily(key)
      if (!c) return {}
      return {
        title: `${c.label} gemstones`,
        description: `${c.label} gemstones from BALTORO and verified sellers, with every treatment disclosed.`,
        alternates: { canonical: `/color/${c.value}` },
      }
    }
    case 'form': {
      const f = STONE_FORMS.find((x) => x.slug === key)
      if (!f) return {}
      return { title: f.plural, description: FORM_INTROS[f.value], alternates: { canonical: `/form/${f.slug}` } }
    }
    case 'origin': {
      const o = await getOriginBySlug(key)
      if (!o) return {}
      return {
        title: `Gemstones from ${o.name}`,
        description: `Gemstones from ${o.name}${o.region ? `, ${o.region}` : ''}.`,
        alternates: { canonical: `/origin/${o.slug}` },
      }
    }
  }
}

export async function Listing({ kind, listKey, query }: { kind: ListingKind; listKey: string; query: URLSearchParams }) {
  const chosen = parseFilters(query)

  switch (kind) {
    case 'collection':
      return (
        <CollectionView
          filters={chosen}
          basePath="/collection"
          title="The Collection"
          intro="Stones from BALTORO and verified sellers. Every listing discloses its treatment; every purchase is protected by Secure Deal."
        />
      )

    case 'gem': {
      const gem = await getGemTypeBySlug(listKey)
      if (!gem) notFound()
      const fixed = { gem: [gem.slug] }
      const facts = [
        gem.mohs ? { label: 'Hardness', value: `${gem.mohs} Mohs` } : null,
        gem.birthstone ? { label: 'Birthstone', value: gem.birthstone } : null,
      ].filter((f): f is { label: string; value: string } => f !== null)
      return (
        <CollectionView
          filters={{ ...chosen, ...fixed }}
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

    case 'color': {
      const c = colorFamily(listKey)
      if (!c) notFound()
      const fixed = { color: [c.value as string] }
      return (
        <CollectionView
          filters={{ ...chosen, ...fixed }}
          fixed={fixed}
          basePath={`/color/${c.value}`}
          title={`${c.label} gemstones`}
          aside={
            <div aria-hidden className="h-20 w-full" style={{ background: `linear-gradient(90deg, transparent, ${c.hex})` }} />
          }
        />
      )
    }

    case 'form': {
      const f = STONE_FORMS.find((x) => x.slug === listKey)
      if (!f) notFound()
      const fixed = { form: [f.value as string] }
      return (
        <CollectionView
          filters={{ ...chosen, ...fixed }}
          fixed={fixed}
          basePath={`/form/${f.slug}`}
          title={f.plural}
          intro={FORM_INTROS[f.value]}
        />
      )
    }

    case 'origin': {
      const o = await getOriginBySlug(listKey)
      if (!o) notFound()
      const fixed = { origin: [o.slug] }
      return (
        <CollectionView
          filters={{ ...chosen, ...fixed }}
          fixed={fixed}
          basePath={`/origin/${o.slug}`}
          title={o.name}
          intro={o.story || [o.region, o.country].filter(Boolean).join(', ')}
        />
      )
    }
  }
}
