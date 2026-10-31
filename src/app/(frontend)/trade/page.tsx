import configPromise from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import { ButtonLink } from '@/components/ui/Button'
import { formatMoney } from '@/domain/money'
import { parseFilters } from '@/lib/catalog/filters'
import { getCatalogPage } from '@/lib/catalog/queries'
import { formatCarats, formatDimensions, formatGrams } from '@/lib/format'
import { stoneHref } from '@/lib/links'

export const metadata: Metadata = {
  title: 'Trade',
  description: 'Wholesale for jewelers, designers, dealers and cutters: trade prices, calibrated parcels, rough and specimens, trade-only stones and price lists.',
  alternates: { canonical: '/trade' },
}

export const revalidate = 600

const OFFER = [
  { t: 'Trade prices', d: 'Your tier’s price is shown on every stone that has one, and charged automatically at checkout.' },
  { t: 'Parcels, rough and specimens', d: 'Calibrated parcels and lots, rough for cutting and mineral specimens, alongside single stones.' },
  { t: 'Trade-only stones', d: 'Some stones are offered to approved trade buyers only and never appear in the public collection.' },
  { t: 'First word on new arrivals', d: 'Choose your gems and we email you as new stones are listed.' },
  { t: 'Price lists', d: 'Download what you can see as a spreadsheet (CSV) or PDF, filtered the way you like.' },
  { t: 'Quotes and viewings', d: 'Send one quote request for stones from several sellers, or ask for a private viewing.' },
]

const STEPS = [
  { t: 'Apply', d: 'Tell us about your business: a few questions, documents optional.' },
  { t: 'We check', d: 'BALTORO reviews every application by hand and assigns your tier.' },
  { t: 'Buy at trade', d: 'Trade prices, the trade catalog and price lists open on your account.' },
]

export default async function TradePage() {
  const payload = await getPayload({ config: configPromise })
  // A real excerpt of the catalog in dealer view, with the trade column locked
  const [sample, tiers] = await Promise.all([
    getCatalogPage({ ...parseFilters({}), sort: 'newest', page: 1 }),
    payload.find({ collection: 'trade-tiers', overrideAccess: false, depth: 0, limit: 10, sort: 'rank', select: { name: true, description: true } }),
  ])
  const rows = sample.stones.slice(0, 6)
  const th = 'label px-3 py-3 text-start font-medium whitespace-nowrap text-mist'

  return (
    <div className="pb-24">
      <section className="container-x grid gap-10 border-b border-hairline pt-12 pb-14 lg:grid-cols-12 lg:pt-20 lg:pb-20">
        <div className="lg:col-span-7">
          <h1 className="text-d1 text-ivory">Wholesale, from the source</h1>
          <p className="mt-7 max-w-[54ch] text-lede text-mist">
            For jewelers, designers, dealers, cutters and manufacturers: calibrated parcels, rough and specimens at trade prices, from BALTORO and
            verified sellers. Every deal is protected by Secure Deal.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink href="/trade/apply" size="lg">
              Apply for trade access
            </ButtonLink>
            <Link href="/trade/catalog" className="text-[0.9375rem] text-glacier underline-offset-4 hover:underline">
              Already approved? Open the trade catalog
            </Link>
          </div>
        </div>
      </section>

      {rows.length ? (
        <section aria-labelledby="dealer-view" className="container-x pt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 id="dealer-view" className="font-display text-[1.75rem] leading-tight text-ivory">
              The dealer view, as you will see it
            </h2>
            <p className="text-[0.875rem] text-mist">Newest listings. Trade prices open after approval.</p>
          </div>
          <div className="-mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)]" tabIndex={0} aria-label="Sample of the trade catalog, scrolls sideways">
            <table className="w-full min-w-[820px] border-collapse text-[0.875rem]">
              <thead className="border-y border-hairline">
                <tr>
                  <th scope="col" className={th}>SKU</th>
                  <th scope="col" className={th}>Stone</th>
                  <th scope="col" className={th}>Weight</th>
                  <th scope="col" className={th}>Size</th>
                  <th scope="col" className={th}>Treatment</th>
                  <th scope="col" className={`${th} text-end`}>Listed</th>
                  <th scope="col" className={`${th} text-end text-gold`}>Trade</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id} className="border-b border-graphite">
                    <td className="data px-3 py-3 whitespace-nowrap text-mist">{s.sku}</td>
                    <td className="px-3 py-3">
                      <Link href={stoneHref(s)} className="inline-flex items-center gap-2.5 text-ivory hover:text-gold">
                        <span className="size-2.5 shrink-0 rotate-45" style={{ background: s.art.color }} aria-hidden />
                        {s.title}
                      </Link>
                    </td>
                    <td className="data px-3 py-3 whitespace-nowrap text-ivory">{s.carats ? formatCarats(s.carats) : s.grams ? formatGrams(s.grams) : '—'}</td>
                    <td className="data px-3 py-3 whitespace-nowrap text-mist">{formatDimensions(s.dimensions) || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-mist">{s.treatment.isNone ? 'None' : s.treatment.name}</td>
                    <td className="data px-3 py-3 text-end whitespace-nowrap text-ivory">{s.price ? formatMoney(s.price.minor, s.price.currency) : 'On request'}</td>
                    <td className="px-3 py-3 text-end whitespace-nowrap">
                      <span className="inline-flex items-center gap-2 text-mist" aria-label="Trade price, shown after approval">
                        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                          <path d="M3 5.5V4a3 3 0 0 1 6 0v1.5M2.5 5.5h7v5h-7Z" fill="none" stroke="var(--gold)" strokeWidth="1" />
                        </svg>
                        <span className="data tracking-[0.3em] text-mist-dim">••••</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="what-you-get" className="container-x grid gap-10 pt-20 lg:grid-cols-12">
        <h2 id="what-you-get" className="text-d3 text-ivory lg:col-span-4">
          What trade buyers get
        </h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
          {OFFER.map((o) => (
            <div key={o.t} className="border-t border-hairline pt-4">
              <dt className="text-[1.0625rem] text-ivory">{o.t}</dt>
              <dd className="mt-2 text-[0.9375rem] text-mist">{o.d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="how" className="container-x grid gap-10 pt-20 lg:grid-cols-12">
        <h2 id="how" className="text-d3 text-ivory lg:col-span-4">
          How to join
        </h2>
        <ol className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
          {STEPS.map((s, i) => (
            <li key={s.t} className="grid content-start gap-2">
              <span className="data text-gold">{i + 1}</span>
              <span className="text-[1.0625rem] text-ivory">{s.t}</span>
              <span className="text-[0.9375rem] text-mist">{s.d}</span>
            </li>
          ))}
        </ol>
      </section>

      {tiers.docs.length ? (
        <section aria-labelledby="tiers" className="container-x grid gap-10 pt-20 lg:grid-cols-12">
          <h2 id="tiers" className="text-d3 text-ivory lg:col-span-4">
            Tiers
          </h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
            {tiers.docs.map((t) => (
              <li key={t.id} className="facet-frame p-6 [--facet-border:color-mix(in_oklab,var(--gold)_25%,transparent)] [--facet-fill:var(--basalt)] [--facet:12px]">
                <p className="font-display text-[1.5rem] text-ivory">{t.name}</p>
                <p className="mt-2 text-[0.9375rem] text-mist">{t.description || 'Assigned by BALTORO when you are approved.'}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="container-x pt-20">
        <div className="flex flex-wrap items-center justify-between gap-6 border-t border-hairline pt-10">
          <p className="max-w-[48ch] text-ivory">Questions before applying, or a large order in mind? Message us and we will answer personally.</p>
          <div className="flex flex-wrap gap-4">
            <ButtonLink href="/trade/apply">Apply for trade access</ButtonLink>
            <ButtonLink href="/contact?subject=trade" variant="secondary">
              Contact us
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  )
}
