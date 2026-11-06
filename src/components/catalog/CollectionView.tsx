import Link from 'next/link'
import type { ReactNode } from 'react'

import { StoneCard } from '@/components/stone/StoneCard'
import { ButtonLink } from '@/components/ui/Button'
import {
  hasActiveFilters,
  toQueryString,
  type CatalogFilters,
  type FixedFilter,
} from '@/lib/catalog/filters'
import { getCatalogPage, getFacetOptions } from '@/lib/catalog/queries'

import { ActiveChips } from './ActiveChips'
import { ListingScrollMemory } from './ListingScrollMemory'
import { Breadcrumbs, type Crumb } from './Breadcrumbs'
import { CatalogProvider, PendingResults } from './CatalogProvider'
import { DealerTable } from './DealerTable'
import { FilterPanel } from './FilterPanel'
import { SaveSearch } from './SaveSearch'
import { MobileFilters, SortSelect, ViewToggle } from './Toolbar'

type Props = {
  filters: CatalogFilters
  fixed?: FixedFilter
  basePath: string
  title: string
  intro?: ReactNode
  aside?: ReactNode
  /** Breadcrumb trail shown above the title (gem pages: Collection › Quartz › Amethyst) */
  crumbs?: Crumb[]
  /** Shown under the header, e.g. the gem's type chips */
  below?: ReactNode
  /** Replaces the plain "no stones" message when no filter is chosen (empty type pages) */
  empty?: ReactNode
}

/** The collection: shared by /collection and every landing page (gem, color, origin, form). */
export async function CollectionView({
  filters,
  fixed = {},
  basePath,
  title,
  intro,
  aside,
  crumbs,
  below,
  empty,
}: Props) {
  const [page, options] = await Promise.all([getCatalogPage(filters), getFacetOptions()])
  const active = hasActiveFilters(filters, fixed)
  const activeCount = (
    toQueryString({ ...filters, sort: 'recommended', view: 'gallery', page: 1 }, {}, fixed).match(
      /[?&]/g,
    ) ?? []
  ).length

  return (
    <CatalogProvider filters={filters} fixed={fixed} basePath={basePath}>
      {/* Compact header, so stones show in the first screen on phones and computers (E6) */}
      <ListingScrollMemory />
      <div className="container-x pt-6 pb-24 lg:pt-10">
        <header className="grid gap-5 border-b border-hairline pb-6 lg:grid-cols-12 lg:gap-8 lg:pb-8">
          <div className="lg:col-span-7">
            {crumbs ? <Breadcrumbs crumbs={crumbs} className="mb-3" /> : null}
            <h1 className="text-d2 text-ivory">{title}</h1>
            {intro ? <div className="mt-3 line-clamp-3 max-w-[60ch] text-[1.0625rem] leading-relaxed text-mist lg:mt-4 lg:line-clamp-none">{intro}</div> : null}
          </div>
          {aside ? <div className="hidden lg:col-span-5 lg:block lg:self-end">{aside}</div> : null}
          {below ? <div className="lg:col-span-12">{below}</div> : null}
        </header>

        <div className="grid gap-10 pt-8 lg:grid-cols-12 lg:gap-12">
          <aside className="hidden lg:col-span-3 lg:block" aria-label="Filters">
            <div
              className="sticky top-[calc(var(--bar-h)+var(--nav-h)+1.5rem)] max-h-[calc(100dvh-var(--bar-h)-var(--nav-h)-3rem)] overflow-y-auto pe-2"
              data-lenis-prevent
            >
              <FilterPanel options={options} />
            </div>
          </aside>

          <section className="min-w-0 lg:col-span-9" aria-label="Results">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <p className="data text-[0.875rem] text-mist" aria-live="polite">
                {page.total} {page.total === 1 ? 'stone' : 'stones'}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <MobileFilters options={options} total={page.total} activeCount={activeCount} />
                <SortSelect />
                <ViewToggle />
              </div>
            </div>
            <div className="mb-8 grid gap-4">
              <ActiveChips filters={filters} fixed={fixed} options={options} basePath={basePath} />
              {/* An empty type page has its own "Notify me" button */}
              {!(empty && !active && page.stones.length === 0) &&
              (active || Object.values(fixed).some((v) => v?.length)) ? (
                <SaveSearch
                  // Saved with the page's fixed filter included, so /gems/ruby alerts are about rubies
                  query={toQueryString({
                    ...filters,
                    page: 1,
                    view: 'gallery',
                    sort: 'recommended',
                  }).replace(/^\?/, '')}
                  suggestedName={title}
                  path={basePath + toQueryString(filters, {}, fixed)}
                />
              ) : null}
            </div>

            <PendingResults>
              {page.stones.length === 0 && empty && !active ? (
                empty
              ) : page.stones.length === 0 ? (
                <div className="grid justify-items-start gap-6 border border-hairline px-6 py-16 sm:px-12">
                  <h2 className="text-d3 text-ivory">No stones match these filters yet.</h2>
                  <p className="max-w-[52ch] text-mist">
                    New stones arrive regularly. Widen the search, or ask us to look for the stone
                    you have in mind.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {active ? (
                      <ButtonLink href={basePath} variant="secondary" scroll={false}>
                        Clear filters
                      </ButtonLink>
                    ) : null}
                    <ButtonLink href="/contact?subject=find-a-stone">Ask us to find it</ButtonLink>
                  </div>
                </div>
              ) : filters.view === 'dealer' ? (
                <DealerTable
                  stones={page.stones}
                  filters={filters}
                  fixed={fixed}
                  basePath={basePath}
                />
              ) : (
                <>
                  {/* Keeps heading levels in order for screen readers: H1, then this, then each stone's H3 */}
                  <h2 className="sr-only">Stones</h2>
                  <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
                    {page.stones.map((s, i) => (
                      <li key={s.id} className="min-w-0">
                        <StoneCard stone={s} priority={i < 3} />
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {page.shown < page.total ? (
                <div className="mt-16 grid justify-items-center gap-4">
                  <p className="data text-[0.8125rem] text-mist">
                    Showing {page.shown} of {page.total}
                  </p>
                  <ButtonLink
                    href={basePath + toQueryString(filters, { page: filters.page + 1 }, fixed)}
                    variant="secondary"
                    scroll={false}
                    rel="next"
                  >
                    Load more
                  </ButtonLink>
                </div>
              ) : null}
            </PendingResults>

            {filters.availability === 'available' ? (
              <p className="mt-16 text-[0.875rem] text-mist">
                Sold stones stay on record.{' '}
                <Link
                  scroll={false}
                  href={basePath + toQueryString(filters, { availability: 'sold', page: 1 }, fixed)}
                  className="text-glacier underline-offset-4 hover:underline"
                >
                  See what has sold
                </Link>
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </CatalogProvider>
  )
}
