import Link from 'next/link'

import { BaltoroVerifiedMark, VerifiedSellerMark } from '@/components/brand/Marks'
import { Price } from '@/components/layout/SiteState'
import { formatDimensions } from '@/lib/format'
import { toQueryString, type CatalogFilters, type FixedFilter, type SortKey } from '@/lib/catalog/filters'
import { stoneHref } from '@/lib/links'
import type { StoneCardView } from '@/lib/views/stone'
import { cn } from '@/utilities/ui'

/** Dense, sortable table for trade buyers (spec 4.5 #7). */
export function DealerTable({
  stones,
  filters,
  fixed,
  basePath,
}: {
  stones: StoneCardView[]
  filters: CatalogFilters
  fixed: FixedFilter
  basePath: string
}) {
  const sortLink = (asc: SortKey, desc: SortKey) => {
    const next = filters.sort === desc ? asc : desc
    return basePath + toQueryString(filters, { sort: next, page: 1 }, fixed)
  }
  const ariaSort = (asc: SortKey, desc: SortKey) =>
    filters.sort === asc ? 'ascending' : filters.sort === desc ? 'descending' : 'none'
  const th = 'px-3 py-3 text-start label font-medium text-mist whitespace-nowrap'

  return (
    <div className="relative -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)]" tabIndex={0} aria-label="Stones table, scrolls sideways">
      <table className="w-full min-w-[980px] border-collapse text-[0.875rem]">
        <caption className="sr-only">Stones in dealer view. Column headers with links change the sort order.</caption>
        <thead className="border-y border-hairline">
          <tr>
            <th scope="col" className={th}>SKU</th>
            <th scope="col" className={th}>Stone</th>
            <th scope="col" className={th} aria-sort={ariaSort('carat-asc', 'carat-desc')}>
              <Link scroll={false} href={sortLink('carat-asc', 'carat-desc')} className="hover:text-ivory">
                Weight {filters.sort === 'carat-asc' ? '↑' : filters.sort === 'carat-desc' ? '↓' : ''}
              </Link>
            </th>
            <th scope="col" className={th}>Size</th>
            <th scope="col" className={th}>Color</th>
            <th scope="col" className={th}>Treatment</th>
            <th scope="col" className={th}>Origin</th>
            <th scope="col" className={th}>Seller</th>
            <th scope="col" className={cn(th, 'text-end')} aria-sort={ariaSort('price-asc', 'price-desc')}>
              <Link scroll={false} href={sortLink('price-asc', 'price-desc')} className="hover:text-ivory">
                Price {filters.sort === 'price-asc' ? '↑' : filters.sort === 'price-desc' ? '↓' : ''}
              </Link>
            </th>
            <th scope="col" className={cn(th, 'text-end')}>Per ct</th>
          </tr>
        </thead>
        <tbody>
          {stones.map((s) => (
            <tr key={s.id} className="border-b border-graphite transition-colors hover:bg-basalt">
              <td className="data px-3 py-3 whitespace-nowrap text-mist">{s.sku}</td>
              <td className="px-3 py-3">
                <Link href={stoneHref(s)} className="flex items-center gap-2 text-ivory hover:text-gold">
                  <span aria-hidden className="size-2 shrink-0 rotate-45" style={{ background: s.art.color }} />
                  <span className="whitespace-nowrap">{s.title}</span>
                  {s.baltoroVerified ? <BaltoroVerifiedMark className="size-4 shrink-0" /> : null}
                  {s.status !== 'live' ? (
                    <span className="label text-gold">{s.status === 'sold' ? 'Sold' : 'Reserved'}</span>
                  ) : null}
                </Link>
              </td>
              <td className="data px-3 py-3 whitespace-nowrap">
                {s.carats ? `${s.carats.toFixed(2)} ct` : s.grams ? `${s.grams} g` : '—'}
                {s.pieces && s.pieces > 1 ? <span className="text-mist"> · {s.pieces} pcs</span> : null}
              </td>
              <td className="data px-3 py-3 whitespace-nowrap text-mist">
                {formatDimensions(s.dimensions) ?? '—'}
                {s.shapeName ? ` · ${s.shapeName}` : ''}
              </td>
              <td className="min-w-[10rem] px-3 py-3 text-mist">{s.colorName ?? "—"}</td>
              <td className={cn('px-3 py-3 whitespace-nowrap', s.treatment.isNone ? 'text-glacier' : 'text-mist')}>
                {s.treatment.isNone ? 'Untreated' : s.treatment.name}
              </td>
              <td className="px-3 py-3 whitespace-nowrap text-mist">{s.origin ?? 'Unknown'}</td>
              <td className="px-3 py-3 whitespace-nowrap text-mist">
                <span className="inline-flex items-center gap-1.5">
                  {s.seller.isHouse ? 'BALTORO' : s.seller.name}
                  {!s.seller.isHouse && s.seller.verified ? <VerifiedSellerMark className="size-3.5" /> : null}
                </span>
              </td>
              <td className="data px-3 py-3 text-end whitespace-nowrap text-ivory">
                {s.price ? <Price minor={s.price.minor} currency={s.price.currency} /> : 'On request'}
                {s.price && s.price.unit !== 'stone' ? (
                  <span className="text-mist"> / {s.price.unit === 'carat' ? 'ct' : s.price.unit}</span>
                ) : null}
              </td>
              <td className="data px-3 py-3 text-end whitespace-nowrap text-mist">
                {s.perCarat && s.price ? <Price minor={s.perCarat} currency={s.price.currency} /> : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
