import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'

import { ReviewForm } from '@/components/marketplace/MarketForms'
import { ShipForm } from '@/components/selling/SellerForms'
import { formatMoney } from '@/domain/money'
import { myReviewState, sellerDeals } from '@/lib/marketplace/views'
import { getSiteSettings } from '@/lib/settings'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Deals', robots: { index: false } }

const fmtDate = (s: string) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default async function SellerDealsPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const [deals, t, site] = await Promise.all([sellerDeals(payload, user), getTranslations('selling.deals'), getSiteSettings()])
  const address = site.address
  const reviewed = await myReviewState(payload, user, deals.map((d) => d.id))

  return (
    <div>
      <h1 className="mb-3 text-d3 text-ivory">{t('title')}</h1>
      <p className="mb-10 max-w-[60ch] text-mist">{t('intro')}</p>
      {deals.length ? (
        <ul className="grid gap-6">
          {deals.map((d) => (
            <li key={d.id} className="grid gap-6 border border-hairline p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="data text-ivory">{d.number}</p>
                  <p className="mt-1 text-[0.9375rem] text-mist">{d.items.map((i) => i.title).join(', ')}</p>
                  <p className="mt-1 text-[0.8125rem] text-mist-dim">
                    {fmtDate(d.createdAt)} · {d.route === 'B' ? t('routeB') : t('routeA')}
                  </p>
                </div>
                <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1 text-[0.875rem]">
                  <dt className="text-mist">{t('price')}</dt>
                  <dd className="data text-end text-ivory">{formatMoney(d.subtotal, d.currency)}</dd>
                  <dt className="text-mist">{t('commission')}</dt>
                  <dd className="data text-end text-mist">− {formatMoney(d.commission, d.currency)}</dd>
                  <dt className="text-mist">{t('youReceive')}</dt>
                  <dd className="data text-end text-gold">{formatMoney(d.payoutDue, d.currency)}</dd>
                </dl>
              </div>
              <div>
                <p className="text-ivory">{d.statusLabel[0].toUpperCase() + d.statusLabel.slice(1)}</p>
              </div>

              {d.status === 'awaiting_shipment' ? (
                <div className="grid gap-5 border-t border-hairline pt-6">
                  {d.route === 'B' && d.shipTo ? (
                    <>
                      <p className="text-ivory">{t('shipToBuyer')}</p>
                      <address className="text-[0.9375rem] text-ivory not-italic">
                        {d.shipTo.name}
                        {d.shipTo.lines.map((l) => (
                          <span key={l} className="block text-mist">
                            {l}
                          </span>
                        ))}
                      </address>
                      <ShipForm dealId={d.id} action="ship_to_buyer" label={t('markShipped')} />
                    </>
                  ) : (
                    <>
                      <p className="text-ivory">{t('shipToBaltoro')}</p>
                      {address ? <p className="max-w-[60ch] whitespace-pre-line text-[0.9375rem] text-mist">{address}</p> : <p className="text-mist">{t('addressByEmail')}</p>}
                      {d.shipBy ? <p className="text-[0.875rem] text-gold">{t('shipBy', { date: fmtDate(d.shipBy) })}</p> : null}
                      <ShipForm dealId={d.id} action="ship_to_baltoro" label={t('markShipped')} />
                    </>
                  )}
                </div>
              ) : d.tracking ? (
                <p className="text-[0.875rem] text-mist">
                  {t('tracking')}: <span className="data text-ivory">{[d.tracking.carrier, d.tracking.number].filter(Boolean).join(' ')}</span>
                </p>
              ) : null}
              {['accepted', 'payout_due', 'completed'].includes(d.status) && !reviewed.has(d.id) ? (
                <div className="grid gap-4 border-t border-hairline pt-6">
                  <p className="text-ivory">{t('rateBuyer')}</p>
                  <ReviewForm dealId={d.id} direction="seller_to_buyer" />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="border border-hairline p-8 text-mist">{t('empty')}</p>
      )}
    </div>
  )
}
