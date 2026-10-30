import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { OfferForm } from '@/components/marketplace/MarketForms'
import { Thumb } from '@/components/selling/Thumb'
import { formatMoney } from '@/domain/money'
import { stoneRefs } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Make an offer', robots: { index: false } }

export default async function NewOfferPage({ searchParams }: { searchParams: Promise<{ stone?: string }> }) {
  const { stone: sku = '' } = await searchParams
  if (!/^[A-Z0-9-]{3,40}$/i.test(sku)) notFound()
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const t = await getTranslations('market.offers')
  // Public fields only. The seller's minimum is never read here.
  const res = await payload.find({
    collection: 'stones',
    overrideAccess: false,
    where: { and: [{ sku: { equals: sku } }, { status: { equals: 'live' } }] },
    depth: 0,
    limit: 1,
    select: { sku: true, acceptOffers: true, currency: true },
  })
  const doc = res.docs[0]
  if (!doc) notFound()
  const stone = (await stoneRefs(payload, [doc.id])).get(doc.id)!

  return (
    <div className="max-w-2xl">
      <h1 className="mb-8 text-d3 text-ivory">{t('newTitle')}</h1>
      <div className="mb-8 grid grid-cols-[64px_minmax(0,1fr)] items-center gap-4">
        <Thumb src={stone.image} color={stone.color} />
        <div>
          <p className="text-ivory">{stone.title}</p>
          {stone.price ? <p className="data text-[0.875rem] text-mist">{t('listedAt', { price: formatMoney(stone.price.minor, stone.price.currency) })}</p> : null}
        </div>
      </div>
      {!doc.acceptOffers ? (
        <p className="text-mist">{t('notOpen')}</p>
      ) : !user._verified ? (
        <p className="text-mist">{t('verifyFirst')}</p>
      ) : (
        <>
          <p className="mb-8 max-w-[60ch] text-mist">{t('newIntro')}</p>
          <OfferForm sku={stone.sku} currency={doc.currency} />
        </>
      )}
    </div>
  )
}
