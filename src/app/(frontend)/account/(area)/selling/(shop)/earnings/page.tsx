import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'

import { formatMoney } from '@/domain/money'
import { sellerEarnings } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Earnings & payouts', robots: { index: false } }

export default async function EarningsPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const [e, t] = await Promise.all([sellerEarnings(payload, user), getTranslations('selling.earnings')])

  return (
    <div className="grid gap-12">
      <div>
        <h1 className="mb-3 text-d3 text-ivory">{t('title')}</h1>
        <p className="max-w-[60ch] text-mist">{t('intro')}</p>
      </div>
      <div className="border border-hairline p-6">
        <p className="label text-mist">{t('pending')}</p>
        <p className="data mt-3 text-[1.75rem] text-gold">{e.pending.length ? e.pending.map((p) => formatMoney(p.amount, p.currency)).join(' + ') : formatMoney(0, 'USD')}</p>
      </div>
      <section aria-labelledby="paid">
        <h2 id="paid" className="mb-6 font-display text-[1.75rem] text-ivory">
          {t('paid')}
        </h2>
        {e.paid.length ? (
          <div className="overflow-x-auto" data-lenis-prevent>
            <table className="w-full min-w-[640px] text-[0.875rem]">
              <thead>
                <tr className="border-b border-hairline text-start text-mist">
                  <th scope="col" className="py-3 pe-4 text-start font-normal">{t('date')}</th>
                  <th scope="col" className="py-3 pe-4 text-start font-normal">{t('deal')}</th>
                  <th scope="col" className="py-3 pe-4 text-end font-normal">{t('gross')}</th>
                  <th scope="col" className="py-3 pe-4 text-end font-normal">{t('commission')}</th>
                  <th scope="col" className="py-3 pe-4 text-end font-normal">{t('amount')}</th>
                  <th scope="col" className="py-3 text-start font-normal">{t('reference')}</th>
                </tr>
              </thead>
              <tbody>
                {e.paid.map((p) => (
                  <tr key={p.id} className="border-b border-hairline">
                    <td className="data py-3 pe-4 text-mist">{p.paidAt.slice(0, 10)}</td>
                    <td className="data py-3 pe-4 text-ivory">{p.deal}</td>
                    <td className="data py-3 pe-4 text-end text-ivory">{formatMoney(p.gross, p.currency)}</td>
                    <td className="data py-3 pe-4 text-end text-mist">− {formatMoney(p.commission, p.currency)}</td>
                    <td className="data py-3 pe-4 text-end text-gold">{formatMoney(p.amount, p.currency)}</td>
                    <td className="py-3 text-mist">
                      {p.method ? `${p.method}, ` : ''}
                      <span className="data">{p.reference}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-mist">{t('none')}</p>
        )}
      </section>
    </div>
  )
}
