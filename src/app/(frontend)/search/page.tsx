import type { Metadata } from 'next'
import Link from 'next/link'

import { VerifiedSellerMark } from '@/components/brand/Marks'
import { SearchBox } from '@/components/catalog/SearchBox'
import { StoneCard } from '@/components/stone/StoneCard'
import { ButtonLink } from '@/components/ui/Button'
import { CollectionView } from '@/components/catalog/CollectionView'
import { parseQuery } from '@/domain/query'
import { parseFilters, type CatalogFilters } from '@/lib/catalog/filters'
import { getCatalogPage } from '@/lib/catalog/queries'
import { search } from '@/lib/catalog/search'
import { getSearchVocabulary } from '@/lib/catalog/search-vocab'
import { getGuideIndex } from '@/lib/guide'
import { getJournal } from '@/lib/journal'
import { getPolicies } from '@/lib/policies'
import { gemHref, originHref, sellerHref } from '@/lib/links'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export const metadata: Metadata = { title: 'Search', robots: { index: false, follow: true } }

export default async function SearchPage({ searchParams }: Props) {
  const raw = (await searchParams).q
  const q = (Array.isArray(raw) ? raw[0] : raw) ?? ''
  const [r, guides, stories, policies, vocab] = await Promise.all([search(q), getGuideIndex(), getJournal(100), getPolicies(), getSearchVocabulary()])

  // "unheated pink stone from pakistan 3-5 ct" → filters (E4). Shown with the collection's
  // filters and removable chips; words it could not place are kept as free text when they help.
  const parsed = parseQuery(q.slice(0, 80), vocab)
  let filters: CatalogFilters | null = null
  if (parsed.understood.length) {
    const { gem, color, shade, origin, treatment, untreated, ctMin, ctMax, rest } = parsed
    const base = { ...parseFilters({}), gem, color, shade, origin, treatment, untreated, ctMin, ctMax }
    for (const candidate of rest ? [{ ...base, q: rest }, base] : [base]) {
      if ((await getCatalogPage(candidate)).total > 0) {
        filters = candidate
        break
      }
    }
  }
  const needle = r.q.toLowerCase()
  const hit = (text: string | null | undefined) => needle.length >= 2 && Boolean(text?.toLowerCase().includes(needle))
  const quick = [
    ...r.gems.map((g) => ({ href: gemHref(g.slug), label: g.name, kind: 'Gem', color: g.color, verified: false })),
    ...r.origins.map((o) => ({ href: originHref(o.slug), label: o.name, kind: 'Origin', color: null, verified: false })),
    ...r.sellers.map((s) => ({ href: sellerHref(s.slug), label: s.name, kind: 'Seller', color: null, verified: s.verified })),
    ...guides.filter((g) => g.status === 'published' && hit(g.name)).map((g) => ({ href: `/gem-guide/${g.slug}`, label: g.name, kind: 'Guide', color: g.color, verified: false })),
    ...stories.filter((p) => hit(p.title) || hit(p.description)).slice(0, 5).map((p) => ({ href: `/journal/${p.slug}`, label: p.title, kind: 'Journal', color: null, verified: false })),
    ...policies.filter((p) => hit(p.title) || hit(p.summary)).slice(0, 5).map((p) => ({ href: `/policies/${p.slug}`, label: p.title, kind: 'Policy', color: null, verified: false })),
  ]

  const quickLinks = quick.length ? (
    <ul className="flex flex-wrap gap-2" aria-label="Gems, origins, sellers, guides and policies">
      {quick.map((x) => (
        <li key={x.href}>
          <Link href={x.href} className="inline-flex h-11 items-center gap-2.5 border border-graphite px-4 text-[0.9375rem] text-ivory hover:border-gold">
            {x.color ? <span aria-hidden className="size-2 rotate-45" style={{ background: x.color }} /> : null}
            <span className="label text-mist">{x.kind}</span>
            {x.label}
            {x.verified ? <VerifiedSellerMark className="size-4" /> : null}
          </Link>
        </li>
      ))}
    </ul>
  ) : null

  if (filters) {
    return (
      <>
        <div className="container-x grid gap-8 pt-10 lg:pt-16">
          <SearchBox initial={q} />
          {quickLinks}
        </div>
        <CollectionView
          filters={filters}
          basePath="/collection"
          title={`Results for “${r.q}”`}
          intro={
            <>
              Understood as {parsed.understood.map((u) => u.label).join(', ')}
              {filters.q ? `, with “${filters.q}”` : ''}. Change or remove any filter below.
            </>
          }
        />
      </>
    )
  }

  return (
    <div className="container-x pt-10 pb-24 lg:pt-16">
      <h1 className="sr-only">Search</h1>
      <SearchBox initial={q} />

      {r.q.length >= 2 ? (
        <div className="mt-12 grid gap-14">
          {quickLinks}

          <section aria-labelledby="stone-results">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 id="stone-results" className="text-d3 text-ivory">
                {r.stoneTotal ? `${r.stoneTotal} ${r.stoneTotal === 1 ? 'stone' : 'stones'}` : 'No stones found'}
              </h2>
              {r.stoneTotal > r.stones.length ? (
                <ButtonLink href={`/collection?q=${encodeURIComponent(r.q)}&availability=all`} variant="secondary">
                  See all in the collection
                </ButtonLink>
              ) : null}
            </div>
            {r.stones.length ? (
              <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
                {r.stones.map((s) => (
                  <li key={s.id} className="min-w-0">
                    <StoneCard stone={s} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="max-w-[52ch] text-mist">
                Try a gem name, a locality such as Hunza or Shigar, or a stock number. Or{' '}
                <Link href="/contact?subject=find-a-stone" className="text-glacier underline-offset-4 hover:underline">
                  ask us to find it
                </Link>
                .
              </p>
            )}
          </section>
        </div>
      ) : (
        <p className="mt-8 text-mist">Search by gem, color, locality, seller or stock number.</p>
      )}
    </div>
  )
}
