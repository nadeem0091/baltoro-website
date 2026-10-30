import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { getPayload } from 'payload'

import { OfferResponse } from '@/components/selling/SellerForms'
import { Thumb } from '@/components/selling/Thumb'
import { formatMoney } from '@/domain/money'
import { sellerOffers } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Offers', robots: { index: false } }

const fmtDate = (s: string) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export default async function SellerOffersPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const [offers, t] = await Promise.all([sellerOffers(payload, user), getTranslations('selling.offers')])
  const open = offers.filter((o) => o.status === 'pending')
  const rest = offers.filter((o) => o.status !== 'pending')

  return (
    <div className="grid gap-14">
      <section aria-labelledby="open-offers">
        <h1 id="open-offers" className="mb-3 text-d3 text-ivory">
          {t('title')}
        </h1>
        <p className="mb-8 max-w-[60ch] text-mist">{t('intro')}</p>
        {open.length ? (
          <ul className="border-t border-hairline">
            {open.map((o) => (
              <li key={o.id} className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 border-b border-hairline py-6 sm:gap-6">
                <Thumb src={o.stone?.image ?? null} color={o.stone?.color ?? '#C6A15B'} />
                <div className="grid min-w-0 gap-3">
                  <div>
                    <p className="text-ivory">{o.stone?.href ? <Link href={o.stone.href} className="hover:text-gold">{o.stone.title}</Link> : o.stone?.title}</p>
                    <p className="mt-1 text-[0.875rem] text-mist">
                      {t('offerLine', { name: o.buyerName ?? '' })} <span className="data text-[1rem] text-gold">{formatMoney(o.amount, o.currency)}</span>
                      {o.stone?.price ? <span className="ms-2">{t('listedAt', { price: formatMoney(o.stone.price.minor, o.stone.price.currency) })}</span> : null}
                    </p>
                    {o.message ? <p className="mt-2 max-w-[60ch] text-[0.9375rem] text-ivory">“{o.message}”</p> : null}
                    {o.expiresAt ? <p className="mt-1 text-[0.8125rem] text-mist-dim">{t('expires', { date: fmtDate(o.expiresAt) })}</p> : null}
                  </div>
                  <OfferResponse offerId={o.id} currency={o.currency} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="border border-hairline p-8 text-mist">{t('emptyOpen')}</p>
        )}
      </section>

      {rest.length ? (
        <section aria-labelledby="past-offers">
          <h2 id="past-offers" className="mb-6 font-display text-[1.75rem] text-ivory">
            {t('past')}
          </h2>
          <ul className="border-t border-hairline">
            {rest.map((o) => (
              <li key={o.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-hairline py-4 text-[0.9375rem]">
                <span className="min-w-0 text-ivory">{o.stone?.title}</span>
                <span className="text-mist">
                  <span className="data text-ivory">{formatMoney(o.acceptedPrice ?? o.counterAmount ?? o.amount, o.currency)}</span>
                  <span className="ms-3">{t(`status.${o.status}`)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
