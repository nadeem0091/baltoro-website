import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { getPayload, type Where } from 'payload'

import { currentUser } from '@/lib/security'
import type { QuoteRequest, SellerProfile } from '@/payload-types'

export const metadata: Metadata = { title: 'Quotes', robots: { index: false } }

const when = (s: string) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export default async function QuotesPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const t = await getTranslations('market.quotes')
  const { sent } = await searchParams
  const staff = Boolean(user.roles?.some((r) => r === 'owner' || r === 'staff'))
  const mine: Where[] = [{ buyer: { equals: user.id } }, { sellerUser: { equals: user.id } }]
  if (staff) mine.push({ isHouse: { equals: true } })
  const res = await payload.find({
    collection: 'quote-requests',
    overrideAccess: false,
    user: { ...user, collection: 'users' },
    where: { or: mine },
    depth: 1,
    limit: 100,
    sort: '-createdAt',
    select: { number: true, status: true, buyer: true, seller: true, items: true, createdAt: true },
    populate: { 'seller-profiles': { shopName: true, isHouse: true }, users: { name: true } },
  })
  const quotes = res.docs as QuoteRequest[]

  return (
    <div>
      <h1 className="mb-3 text-d3 text-ivory">{t('title')}</h1>
      <p className="mb-8 max-w-[60ch] text-mist">{t('intro')}</p>
      {sent ? (
        <p role="status" className="mb-8 text-success">
          {t('sent')}
        </p>
      ) : null}
      {quotes.length ? (
        <ul className="border-t border-hairline">
          {quotes.map((q) => {
            const asBuyer = (typeof q.buyer === 'object' ? q.buyer?.id : q.buyer) === user.id
            const seller = q.seller as SellerProfile
            const other = asBuyer ? (seller?.isHouse ? 'BALTORO' : seller?.shopName) : typeof q.buyer === 'object' ? q.buyer?.name?.split(' ')[0] : ''
            return (
              <li key={q.id}>
                <Link href={`/account/quotes/${q.id}`} className="grid gap-1 border-b border-hairline py-4 hover:bg-basalt sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:px-3">
                  <span className="data text-ivory">{q.number}</span>
                  <span className="min-w-0 truncate text-[0.9375rem] text-mist">
                    {asBuyer ? t('to', { name: other ?? '' }) : t('from', { name: other ?? '' })} · {t('stones', { count: q.items?.length ?? 0 })} · {when(q.createdAt)}
                  </span>
                  <span className={q.status === 'open' && !asBuyer ? 'text-gold' : 'text-ivory'}>{t(`status.${q.status}`)}</span>
                </Link>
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
