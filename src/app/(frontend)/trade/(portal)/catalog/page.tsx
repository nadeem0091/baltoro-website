import configPromise from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import { addToQuoteList } from '@/app/(frontend)/actions/trade'
import { TradeAlertsForm } from '@/components/trade/TradeForms'
import { formatMoney } from '@/domain/money'
import { parseFilters, toQueryString } from '@/lib/catalog/filters'
import { getFacetOptions } from '@/lib/catalog/queries'
import { formatCarats, formatDimensions, formatGrams } from '@/lib/format'
import { currentUser } from '@/lib/security'
import { tradeCatalog, tradeContext } from '@/lib/trade/catalog'
import { cn } from '@/utilities/ui'

export const metadata: Metadata = { title: 'Trade catalog', robots: { index: false, follow: false } }

const UNIT: Record<string, string> = { stone: '', carat: '/ct', gram: '/g', kg: '/kg', lot: '/lot' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function TradeCatalogPage({ searchParams }: Props) {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const ctx = (await tradeContext(payload, user))!
  const filters = { ...parseFilters(await searchParams), view: 'dealer' as const }
  const [{ rows, total }, options, gemTypes] = await Promise.all([
    tradeCatalog(payload, user, ctx, filters),
    getFacetOptions(),
    payload.find({ collection: 'gem-types', where: { menuGem: { equals: true } }, depth: 0, limit: 200, sort: 'order', overrideAccess: false, pagination: false, select: { name: true } }),
  ])
  const qs = (patch: Parameters<typeof toQueryString>[1]) => '/trade/catalog' + toQueryString(filters, { ...patch, page: 1 }, {})
  const listQs = toQueryString(filters, { page: 1 }, {})
  const chip = (on: boolean) => cn('inline-flex min-h-10 items-center text-[0.875rem] hover:text-ivory', on ? 'text-ivory underline decoration-gold underline-offset-8' : 'text-mist')
  const th = 'label px-3 py-3 text-start font-medium whitespace-nowrap text-mist'
  const selectedAlerts = (user.tradeAlerts ?? []).map((g) => (typeof g === 'object' ? g.id : g))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-d2 text-ivory">Trade catalog</h1>
          <p className="data mt-3 text-[0.875rem] text-mist">
            {total} {total === 1 ? 'stone' : 'stones'}
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          <a href={`/trade/price-list.csv${listQs}`} className="text-glacier underline-offset-4 hover:underline">
            Price list (CSV)
          </a>
          <a href={`/trade/price-list.pdf${listQs}`} className="text-glacier underline-offset-4 hover:underline">
            Price list (PDF)
          </a>
        </div>
      </header>

      <nav aria-label="Filter the trade catalog" className="grid gap-3 border-y border-hairline py-5">
        <div className="flex flex-wrap items-center gap-x-5">
          <span className="label w-20 text-mist">Gem</span>
          <Link href={qs({ gem: [] })} className={chip(!filters.gem.length)}>
            All
          </Link>
          {options.gems.map((g) => (
            <Link key={g.slug} href={qs({ gem: [g.slug] })} className={chip(filters.gem.includes(g.slug))}>
              {g.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-5">
          <span className="label w-20 text-mist">Form</span>
          {[
            ['', 'All'],
            ['faceted', 'Faceted'],
            ['parcel', 'Parcels'],
            ['rough', 'Rough'],
            ['specimen', 'Specimens'],
            ['cabochon', 'Cabochons'],
          ].map(([v, label]) => (
            <Link key={v} href={qs({ form: v ? [v] : [] })} className={chip(v ? filters.form.includes(v) : !filters.form.length)}>
              {label}
            </Link>
          ))}
        </div>
      </nav>

      {rows.length ? (
        <div className="relative -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)]" tabIndex={0} aria-label="Trade catalog table, scrolls sideways">
          <table className="w-full min-w-[1200px] border-collapse text-[0.875rem]">
            <caption className="sr-only">Stones with your trade price. Prices are in the stone’s own currency.</caption>
            <thead className="border-b border-hairline">
              <tr>
                <th scope="col" className={th}>SKU</th>
                <th scope="col" className={cn(th, 'min-w-[240px]')}>Stone</th>
                <th scope="col" className={th}>Weight</th>
                <th scope="col" className={th}>Size</th>
                <th scope="col" className={th}>Treatment</th>
                <th scope="col" className={th}>Origin</th>
                <th scope="col" className={th}>Seller</th>
                <th scope="col" className={cn(th, 'text-end')}>Listed</th>
                <th scope="col" className={cn(th, 'text-end text-gold')}>Your price</th>
                <th scope="col" className={cn(th, 'text-end')}>MOQ</th>
                <th scope="col" className={th}>
                  <span className="sr-only">Quote</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-b border-graphite hover:bg-basalt">
                  <td className="data px-3 py-3 whitespace-nowrap text-mist">{s.sku}</td>
                  <td className="px-3 py-3">
                    <Link href={`/trade/stones/${s.sku}`} className="inline-flex items-center gap-2.5 text-ivory hover:text-gold">
                      <span className="size-2.5 shrink-0 rotate-45" style={{ background: s.art.color }} aria-hidden />
                      {s.title}
                    </Link>
                    {s.tradeOnly ? <span className="label ms-2 text-[0.625rem] text-gold">Trade only</span> : null}
                    {s.status !== 'live' ? <span className="ms-2 text-[0.75rem] text-mist">{s.status === 'reserved' ? 'Reserved' : 'Sold'}</span> : null}
                  </td>
                  <td className="data px-3 py-3 whitespace-nowrap text-ivory">{s.carats ? formatCarats(s.carats) : s.grams ? formatGrams(s.grams) : '—'}</td>
                  <td className="data px-3 py-3 whitespace-nowrap text-mist">{formatDimensions(s.dimensions) || '—'}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-mist">{s.treatment.isNone ? 'None' : s.treatment.name}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-mist">{s.origin ?? 'Unknown'}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-mist">{s.seller.isHouse ? 'BALTORO' : s.seller.name}</td>
                  <td className="data px-3 py-3 text-end whitespace-nowrap text-mist">
                    {s.price ? `${formatMoney(s.price.minor, s.price.currency)}${UNIT[s.price.unit] ?? ''}` : 'On request'}
                  </td>
                  <td className="data px-3 py-3 text-end whitespace-nowrap text-gold">
                    {s.trade ? `${formatMoney(s.trade.minor, s.trade.currency)}${UNIT[s.trade.unit] ?? ''}` : <span className="text-mist-dim">Quote</span>}
                  </td>
                  <td className="data px-3 py-3 text-end whitespace-nowrap text-mist">{s.moq ?? '—'}</td>
                  <td className="px-3 py-2 text-end">
                    {s.status === 'live' ? (
                      <form action={addToQuoteList}>
                        <input type="hidden" name="sku" value={s.sku} />
                        <input type="hidden" name="stay" value="1" />
                        <button type="submit" className="min-h-10 px-2 text-[0.8125rem] whitespace-nowrap text-glacier hover:underline">
                          Add to quote
                        </button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-mist">No stones match. Try another gem or form.</p>
      )}

      <section aria-labelledby="alerts" className="grid gap-4 border-t border-hairline pt-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="alerts" className="font-display text-[1.5rem] text-ivory">
            New-arrival emails
          </h2>
          <p className="mt-2 text-[0.9375rem] text-mist">We email you when a stone in these gems is listed, including trade-only stones.</p>
        </div>
        <div className="lg:col-span-8">
          <TradeAlertsForm gems={gemTypes.docs.map((g) => ({ id: g.id, name: g.name }))} selected={selectedAlerts} />
        </div>
      </section>
    </div>
  )
}
