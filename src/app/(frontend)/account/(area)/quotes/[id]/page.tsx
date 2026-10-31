import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { addQuoteToBag, withdrawQuoteAction } from '@/app/(frontend)/actions/trade'
import { Thumb } from '@/components/selling/Thumb'
import { QuoteAnswerForm } from '@/components/trade/TradeForms'
import { Button } from '@/components/ui/Button'
import { formatMoney } from '@/domain/money'
import { stoneRefs } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'
import type { QuoteRequest, SellerProfile } from '@/payload-types'

export const metadata: Metadata = { title: 'Quote', robots: { index: false } }

const relId = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number))
const stillValid = (until: string | null | undefined) => Boolean(until) && new Date(until!).getTime() > Date.now()
const fmt = (s: string) => new Date(s).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const t = await getTranslations('market.quotes')
  // Read as this user: buyer, seller, or staff (for BALTORO's own stones)
  const res = await payload.find({
    collection: 'quote-requests',
    overrideAccess: false,
    user: { ...user, collection: 'users' },
    where: { id: { equals: id } },
    depth: 1,
    limit: 1,
    populate: { 'seller-profiles': { shopName: true, isHouse: true }, users: { name: true }, stones: { title: true } },
  })
  const q = res.docs[0] as QuoteRequest | undefined
  if (!q) notFound()
  const staff = Boolean(user.roles?.some((r) => r === 'owner' || r === 'staff'))
  const isBuyer = relId(q.buyer) === user.id
  const canAnswer = relId(q.sellerUser) === user.id || (Boolean(q.isHouse) && staff)
  if (!isBuyer && !canAnswer && !staff) notFound()
  const seller = q.seller as SellerProfile
  const items = q.items ?? []
  const refs = await stoneRefs(payload, items.map((i) => relId(i.stone)))
  const valid = q.status === 'quoted' && stillValid(q.validUntil)

  return (
    <div className="max-w-4xl">
      <Link href="/account/quotes" className="text-[0.875rem] text-glacier underline-offset-4 hover:underline">
        {t('all')}
      </Link>
      <div className="mt-6 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="data text-[1.75rem] text-ivory">{q.number}</h1>
          <p className="mt-2 text-mist">
            {isBuyer ? t('to', { name: seller?.isHouse ? 'BALTORO' : (seller?.shopName ?? '') }) : t('from', { name: typeof q.buyer === 'object' ? (q.buyer?.name ?? '') : '' })}
          </p>
        </div>
        <p className="text-ivory">{t(`status.${q.status}`)}</p>
      </div>

      {q.note ? (
        <p className="mb-8 max-w-[60ch] border-s border-hairline ps-4 text-ivory/90">
          <span className="block text-[0.8125rem] text-mist">{t('buyerNote')}</span>
          {q.note}
        </p>
      ) : null}

      {canAnswer && q.status === 'open' ? (
        <QuoteAnswerForm
          quoteId={q.id}
          items={items.map((it, index) => {
            const ref = refs.get(relId(it.stone))
            return {
              index,
              title: it.title ?? ref?.title ?? '',
              sku: it.sku ?? '',
              request: it.request ?? null,
              currency: it.currency ?? ref?.price?.currency ?? 'USD',
              listed: ref?.price ? formatMoney(ref.price.minor, ref.price.currency) : null,
            }
          })}
          labels={{
            price: t('answer.price'),
            listed: t('answer.listed'),
            reply: t('answer.reply'),
            valid: t('answer.valid'),
            days: t('answer.days'),
            send: t('answer.send'),
            decline: t('answer.decline'),
            sending: t('answer.sending'),
          }}
        />
      ) : (
        <>
          <ul className="border-t border-hairline">
            {items.map((it, i) => {
              const ref = refs.get(relId(it.stone))
              return (
                <li key={i} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 border-b border-hairline py-4">
                  <Thumb src={ref?.image ?? null} color={ref?.color ?? '#C6A15B'} size={56} />
                  <div className="min-w-0">
                    <p className="text-ivory">{ref?.href ? <Link href={ref.href} className="hover:text-gold">{it.title}</Link> : it.title}</p>
                    <p className="data text-[0.8125rem] text-mist">
                      {it.sku}
                      {it.request ? <span className="ms-3 font-sans text-ivory/80">“{it.request}”</span> : null}
                    </p>
                  </div>
                  <p className="data text-end">
                    {typeof it.quotedPrice === 'number' ? (
                      <span className="text-gold">{formatMoney(it.quotedPrice, it.currency ?? 'USD')}</span>
                    ) : q.status === 'quoted' ? (
                      <span className="text-[0.8125rem] text-mist">{t('notQuoted')}</span>
                    ) : null}
                  </p>
                </li>
              )
            })}
          </ul>
          {q.reply ? (
            <p className="mt-6 max-w-[60ch] text-ivory/90">
              <span className="block text-[0.8125rem] text-mist">{q.status === 'declined' ? t('declinedNote') : t('sellerNote')}</span>
              {q.reply}
            </p>
          ) : null}
          {isBuyer && q.status === 'quoted' ? (
            <div className="mt-8 grid gap-3">
              {valid ? (
                <>
                  <p className="text-ivory">{t('validUntil', { date: fmt(q.validUntil!) })}</p>
                  <form action={addQuoteToBag}>
                    <input type="hidden" name="quoteId" value={q.id} />
                    <Button type="submit">{t('addToBag')}</Button>
                  </form>
                  <p className="text-[0.875rem] text-mist">{t('checkoutNote')}</p>
                </>
              ) : (
                <p className="text-mist">{t('expired')}</p>
              )}
            </div>
          ) : null}
          {isBuyer && q.status === 'open' ? (
            <form action={withdrawQuoteAction} className="mt-8">
              <input type="hidden" name="quoteId" value={q.id} />
              <button type="submit" className="min-h-11 text-[0.875rem] text-mist underline-offset-4 hover:text-ivory hover:underline">
                {t('withdraw')}
              </button>
            </form>
          ) : null}
        </>
      )}
    </div>
  )
}
