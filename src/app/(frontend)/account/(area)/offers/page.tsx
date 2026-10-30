import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { getPayload } from 'payload'

import { BuyerOfferActions } from '@/components/marketplace/MarketForms'
import { Thumb } from '@/components/selling/Thumb'
import { ButtonLink } from '@/components/ui/Button'
import { formatMoney } from '@/domain/money'
import { buyerOffers } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Your offers', robots: { index: false } }

const stillOpen = (until: string | null) => Boolean(until) && new Date(until!).getTime() > Date.now()
const fmt = (s: string) => new Date(s).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

export default async function BuyerOffersPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const [offers, t, { sent }] = await Promise.all([buyerOffers(payload, user), getTranslations('market.offers'), searchParams])

  return (
    <div>
      <h1 className="mb-3 text-d3 text-ivory">{t('title')}</h1>
      <p className="mb-8 max-w-[60ch] text-mist">{t('intro')}</p>
      {sent ? (
        <p role="status" className="mb-8 text-success">
          {t('sent')}
        </p>
      ) : null}
      {offers.length ? (
        <ul className="border-t border-hairline">
          {offers.map((o) => {
            const acceptedLive = o.status === 'accepted' && stillOpen(o.acceptedUntil)
            return (
              <li key={o.id} className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 border-b border-hairline py-6 sm:gap-6">
                <Thumb src={o.stone?.image ?? null} color={o.stone?.color ?? '#C6A15B'} />
                <div className="grid min-w-0 gap-3">
                  <div>
                    <p className="text-ivory">{o.stone?.href ? <Link href={o.stone.href} className="hover:text-gold">{o.stone.title}</Link> : o.stone?.title}</p>
                    <p className="mt-1 text-[0.875rem] text-mist">
                      {t('yourOffer')} <span className="data text-ivory">{formatMoney(o.amount, o.currency)}</span>
                      {o.stone?.price ? <span className="ms-3">{t('listedAt', { price: formatMoney(o.stone.price.minor, o.stone.price.currency) })}</span> : null}
                    </p>
                    <p className="mt-2 text-[0.9375rem] text-ivory">{t(`state.${o.status}`)}</p>
                    {o.status === 'countered' && o.counterAmount ? (
                      <p className="mt-1 text-[0.9375rem] text-mist">
                        {t('counterIs')} <span className="data text-gold">{formatMoney(o.counterAmount, o.currency)}</span>
                      </p>
                    ) : null}
                  </div>
                  {acceptedLive ? (
                    <div className="grid gap-2">
                      <p className="text-[0.9375rem] text-ivory">
                        {t('buyAt', { price: formatMoney(o.acceptedPrice ?? o.amount, o.currency) })} <span className="text-mist">{t('until', { date: fmt(o.acceptedUntil!) })}</span>
                      </p>
                      {o.stone?.href ? (
                        <ButtonLink href={o.stone.href} className="justify-self-start">
                          {t('goBuy')}
                        </ButtonLink>
                      ) : null}
                    </div>
                  ) : o.status === 'pending' || o.status === 'countered' ? (
                    <BuyerOfferActions offerId={o.id} canAcceptCounter={o.status === 'countered'} />
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="border border-hairline p-8 text-mist">{t('empty')}</p>
      )}
    </div>
  )
}
