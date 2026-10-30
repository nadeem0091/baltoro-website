import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { getPayload } from 'payload'

import { ButtonLink } from '@/components/ui/Button'
import { formatMoney } from '@/domain/money'
import { sellerOverview } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Seller area', robots: { index: false } }

export default async function SellingOverview() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const [o, t] = await Promise.all([sellerOverview(payload, user), getTranslations('selling.overview')])

  const tiles = [
    { href: '/account/selling/listings', value: o.live, label: t('live') },
    { href: '/account/selling/listings?status=pending', value: o.pending, label: t('pending') },
    { href: '/account/selling/listings', value: o.views, label: t('views') },
    { href: '/account/messages', value: o.unread, label: t('unread') },
    { href: '/account/selling/offers', value: o.offers, label: t('offers') },
    { href: '/account/selling/deals', value: o.dealsActive, label: t('deals') },
  ]

  return (
    <div className="grid gap-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-d3 text-ivory">{t('title')}</h1>
        <ButtonLink href="/account/selling/listings/new">{t('addStone')}</ButtonLink>
      </div>

      {o.toShip.length ? (
        <section aria-labelledby="to-ship" className="border-s-2 border-gold ps-5">
          <h2 id="to-ship" className="text-[1.125rem] text-ivory">
            {t('toShip', { count: o.toShip.length })}
          </h2>
          <ul className="mt-3 grid gap-2">
            {o.toShip.map((d) => (
              <li key={d.id} className="text-mist">
                <Link href="/account/selling/deals" className="data text-glacier underline-offset-4 hover:underline">
                  {d.number}
                </Link>{' '}
                {d.items.map((i) => i.title).join(', ')}
                {d.shipBy ? <span className="ms-2 text-ivory">{t('shipBy', { date: new Date(d.shipBy).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) })}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ul className="grid grid-cols-2 border-s border-t border-hairline sm:grid-cols-3">
        {tiles.map((x) => (
          <li key={x.label} className="border-e border-b border-hairline">
            <Link href={x.href} className="grid gap-1 p-5 hover:bg-basalt">
              <span className="data text-[1.75rem] text-ivory">{x.value}</span>
              <span className="text-[0.875rem] text-mist">{x.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="money" className="grid gap-6 sm:grid-cols-2">
        <h2 id="money" className="sr-only">
          {t('moneyTitle')}
        </h2>
        <div className="border border-hairline p-6">
          <p className="label text-mist">{t('earningsPending')}</p>
          <p className="data mt-3 text-[1.5rem] text-gold">
            {o.earnings.pending.length ? o.earnings.pending.map((p) => formatMoney(p.amount, p.currency)).join(' + ') : formatMoney(0, 'USD')}
          </p>
          <p className="mt-2 text-[0.875rem] text-mist">{t('earningsPendingNote')}</p>
        </div>
        <div className="border border-hairline p-6">
          <p className="label text-mist">{t('earningsPaid')}</p>
          <p className="data mt-3 text-[1.5rem] text-ivory">
            {o.earnings.paid.length
              ? Object.entries(o.earnings.paid.reduce<Record<string, number>>((m, p) => ({ ...m, [p.currency]: (m[p.currency] ?? 0) + p.amount }), {}))
                  .map(([c, n]) => formatMoney(n, c))
                  .join(' + ')
              : formatMoney(0, 'USD')}
          </p>
          <Link href="/account/selling/earnings" className="mt-2 inline-block text-[0.875rem] text-glacier underline-offset-4 hover:underline">
            {t('earningsLink')}
          </Link>
        </div>
      </section>
    </div>
  )
}
