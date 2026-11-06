import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'

import { CollectionView } from '@/components/catalog/CollectionView'
import { SaveSearch } from '@/components/catalog/SaveSearch'
import { StoneCard } from '@/components/stone/StoneCard'
import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { canonicalFamilySlug } from '@/domain/colors'
import { getColorCounts, getColorTree, swatchCss } from '@/lib/catalog/color-tree'
import { ancestorsOf, childrenOf, type GemNode } from '@/domain/gem-tree'
import { getGemCounts, getGemTree } from '@/lib/catalog/gem-tree'
import { getCatalogPage } from '@/lib/catalog/queries'
import { gemHref, originHref } from '@/lib/links'
import { OriginPin } from '@/components/maps/OriginPin'
import { getOriginLinks, originAncestors } from '@/lib/catalog/origin-tree'
import { getCachedRedirects } from '@/utilities/getRedirects'
import { parseFilters } from '@/lib/catalog/filters'
import { getGemTypeBySlug, getOriginBySlug } from '@/lib/catalog/landing'
import type { ListingKind } from '@/lib/catalog/listing-path'

/**
 * The listing pages: /collection, /gems/[gem], /color/[color], /form/[form], /origin/[origin].
 * They are rendered by the cacheable route /l/[kind]/[key]/[query] (see listing-path.ts).
 */

const FORM_INTROS: Record<string, string> = {
  faceted:
    'Cut and polished stones, ready to set. Dimensions in millimeters, weights to two decimals.',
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
        description:
          gem.summary ??
          `${gem.name} from BALTORO and verified sellers, with every treatment disclosed.`,
        alternates: { canonical: `/gems/${gem.slug}` },
      }
    }
    case 'color': {
      const { families } = await getColorTree()
      const c = families.find((f) => f.slug === canonicalFamilySlug(key))
      if (!c) return {}
      return {
        title: `${c.name} gemstones`,
        description:
          c.description ??
          `${c.name} gemstones from BALTORO and verified sellers, with every treatment disclosed.`,
        alternates: { canonical: `/color/${c.slug}` },
      }
    }
    case 'form': {
      const f = STONE_FORMS.find((x) => x.slug === key)
      if (!f) return {}
      return {
        title: f.plural,
        description: FORM_INTROS[f.value],
        alternates: { canonical: `/form/${f.slug}` },
      }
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

/** The gem's types as a row of chips with counts (Update 02+03 B3). */
function TypeChips({
  gem,
  types,
  counts,
  total,
}: {
  gem: GemNode
  types: GemNode[]
  counts: Map<number, number>
  total: number
}) {
  return (
    <nav aria-label={`${gem.name} types`}>
      <ul className="flex flex-wrap gap-2">
        <li>
          <span
            aria-current="page"
            className="facet-frame tag tag-gold h-8 px-3 normal-case tracking-normal text-[0.8125rem]"
          >
            All {gem.name} <span className="data ms-1.5">{total}</span>
          </span>
        </li>
        {types.map((t) => (
          <li key={t.slug}>
            <Link
              href={gemHref(t.slug)}
              className="facet-frame tag tag-quiet h-8 px-3 normal-case tracking-normal text-[0.8125rem] text-ivory/90 hover:text-gold"
            >
              <span
                aria-hidden
                className="me-2 size-1.5 rotate-45"
                style={{ background: t.color }}
              />
              {t.name} <span className="data ms-1.5 text-mist">{counts.get(t.id) ?? 0}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** An empty gem or type page is never a dead end: what it is, an alert, and similar stones (B3). */
async function EmptyGem({ node, parent }: { node: GemNode; parent: GemNode | null }) {
  const similar = parent
    ? (await getCatalogPage({ ...parseFilters({}), gem: [parent.slug] })).stones.slice(0, 3)
    : []
  const query = `gem=${node.slug}`
  return (
    <div className="grid gap-12">
      <div className="grid justify-items-start gap-5 border border-hairline px-6 py-12 sm:px-12">
        <h2 className="text-d3 text-ivory">No {node.name} on the site right now.</h2>
        {node.summary ? <p className="max-w-[56ch] text-mist">{node.summary}</p> : null}
        <p className="max-w-[56ch] text-mist">
          New stones arrive regularly. We can email you when one is listed.
        </p>
        <SaveSearch
          query={query}
          suggestedName={node.name}
          path={gemHref(node.slug)}
          label="Notify me when one is listed"
        />
      </div>
      {similar.length && parent ? (
        <section aria-labelledby="similar">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 id="similar" className="font-display text-[1.75rem] text-ivory">
              Other {parent.name}
            </h2>
            <Link
              href={gemHref(parent.slug)}
              className="text-[0.875rem] text-glacier underline-offset-4 hover:underline"
            >
              All {parent.name}
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-8">
            {similar.map((st) => (
              <li key={st.id} className="min-w-0">
                <StoneCard stone={st} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

/** Where an old /gems/<slug> address now points, if it was renamed or merged. */
async function gemRedirect(slug: string): Promise<string | null> {
  const redirects = await getCachedRedirects()()
  const hit = redirects.find((r) => r.from === `/gems/${slug}`)
  return hit?.to?.type === 'custom' && hit.to.url ? hit.to.url : null
}

export async function Listing({
  kind,
  listKey,
  query,
}: {
  kind: ListingKind
  listKey: string
  query: URLSearchParams
}) {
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
      const [gem, tree] = await Promise.all([getGemTypeBySlug(listKey), getGemTree()])
      const node = gem ? tree.bySlug.get(gem.slug) : undefined
      if (!gem || !node) {
        // A renamed or merged gem: its old address lives on as a redirect (B5)
        const to = await gemRedirect(listKey)
        if (to) permanentRedirect(to)
        notFound()
      }
      const counts = await getGemCounts(tree)
      const trail = ancestorsOf(tree, node)
      const types = childrenOf(tree, node).filter((t) => (counts.get(t.id) ?? 0) > 0)
      const parent = trail.length > 1 ? trail[trail.length - 2] : null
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
          crumbs={[
            { name: 'Collection', href: '/collection' },
            ...trail.map((n) => ({ name: n.name, href: gemHref(n.slug) })),
          ]}
          below={
            types.length ? (
              <TypeChips
                gem={node}
                types={types}
                counts={counts}
                total={counts.get(node.id) ?? 0}
              />
            ) : null
          }
          empty={<EmptyGem node={node} parent={parent} />}
          aside={
            facts.length ? (
              <dl
                className="grid grid-cols-2 gap-6 border-s ps-6"
                style={{ borderColor: gem.color }}
              >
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
      // Old and everyday names keep working: /color/yellow-green, /color/violet
      const slug = canonicalFamilySlug(listKey)
      if (slug !== listKey) permanentRedirect(`/color/${slug}`)
      const [{ families, shades }, counts] = await Promise.all([getColorTree(), getColorCounts()])
      const c = families.find((f) => f.slug === slug)
      if (!c) notFound()
      const fixed = { color: [c.slug] }
      const own = shades.filter((s) => s.family === c.slug && (counts.shades[s.slug] ?? 0) > 0)
      const chosenShade =
        chosen.shade.length === 1 ? shades.find((s) => s.slug === chosen.shade[0]) : undefined
      return (
        <CollectionView
          filters={{ ...chosen, ...fixed }}
          fixed={fixed}
          basePath={`/color/${c.slug}`}
          title={chosenShade ? `${chosenShade.name} gemstones` : `${c.name} gemstones`}
          intro={
            chosenShade ? (
              <>
                {chosenShade.description}
                {chosenShade.labOnly ? (
                  <span className="mt-2 block text-[0.9375rem]">Shown per lab report.</span>
                ) : null}
              </>
            ) : (
              (c.description ?? undefined)
            )
          }
          crumbs={[
            { name: 'Collection', href: '/collection' },
            { name: 'All colors', href: '/colors' },
            { name: c.name, href: `/color/${c.slug}` },
          ]}
          below={
            own.length ? (
              <nav aria-label={`${c.name} shades`}>
                <ul className="flex flex-wrap gap-2">
                  {own.map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={`/color/${c.slug}?shade=${s.slug}`}
                        aria-current={chosenShade?.slug === s.slug ? 'page' : undefined}
                        className={`facet-frame tag h-8 px-3 text-[0.8125rem] tracking-normal normal-case hover:text-gold ${chosenShade?.slug === s.slug ? 'tag-gold' : 'tag-quiet text-ivory/90'}`}
                      >
                        <span
                          aria-hidden
                          className="me-2 size-2.5 border border-white/15"
                          style={{ background: swatchCss(s.hex, s.hex2) }}
                        />
                        {s.name}{' '}
                        <span className="data ms-1.5 text-mist">{counts.shades[s.slug]}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null
          }
          aside={
            <div
              aria-hidden
              className="h-20 w-full"
              style={{ background: `linear-gradient(90deg, transparent, ${c.hex})` }}
            />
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
      const above = originAncestors(await getOriginLinks(), o.slug)
      return (
        <CollectionView
          filters={{ ...chosen, ...fixed }}
          fixed={fixed}
          basePath={`/origin/${o.slug}`}
          title={o.name}
          intro={o.story || [o.kind !== 'region' ? o.region : null, o.kind !== 'country' ? o.country : null].filter(Boolean).join(', ') || undefined}
          crumbs={[{ name: 'Origins', href: '/origins' }, ...above.map((a) => ({ name: a.name, href: originHref(a.slug) }))]}
          aside={
            typeof o.lat === 'number' && typeof o.lng === 'number' ? (
              <figure>
                <OriginPin lat={o.lat} lng={o.lng} label={o.name} span={o.kind === 'country' ? 320 : 140} className="facet-frame [--facet-fill:transparent] [--facet:14px]" />
                <figcaption className="mt-2 text-[0.75rem] text-mist-dim">
                  Approximate area. <Link href="/origins" className="text-glacier underline-offset-4 hover:underline">See all origins on the map</Link>
                </figcaption>
              </figure>
            ) : undefined
          }
        />
      )
    }
  }
}
