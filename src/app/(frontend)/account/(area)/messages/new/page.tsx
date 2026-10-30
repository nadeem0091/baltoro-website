import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { NewConversationForm } from '@/components/marketplace/MarketForms'
import { Thumb } from '@/components/selling/Thumb'
import { stoneRefs } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Message the seller', robots: { index: false } }

export default async function NewMessagePage({ searchParams }: { searchParams: Promise<{ stone?: string; topic?: string }> }) {
  const { stone: sku = '', topic } = await searchParams
  if (!/^[A-Z0-9-]{3,40}$/i.test(sku)) notFound()
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'stones',
    overrideAccess: false,
    where: { and: [{ sku: { equals: sku } }, { status: { in: ['live', 'reserved', 'sold'] } }] },
    depth: 1,
    limit: 1,
    select: { sku: true, seller: true },
    populate: { 'seller-profiles': { shopName: true } },
  })
  const doc = res.docs[0]
  if (!doc) notFound()
  // Already talking about this stone: continue that conversation
  const existing = await payload.find({
    collection: 'threads',
    overrideAccess: true,
    where: { and: [{ buyer: { equals: user.id } }, { stone: { equals: doc.id } }] },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) redirect(`/account/messages/${existing.docs[0].id}`)
  const [refs, t] = await Promise.all([stoneRefs(payload, [doc.id]), getTranslations('market.messages')])
  const stone = refs.get(doc.id)!
  const shop = typeof doc.seller === 'object' && doc.seller ? doc.seller.shopName : 'the seller'

  return (
    <div className="max-w-2xl">
      <h1 className="mb-8 text-d3 text-ivory">{t('newTitle', { shop })}</h1>
      <div className="mb-8 grid grid-cols-[64px_minmax(0,1fr)] items-center gap-4">
        <Thumb src={stone.image} color={stone.color} />
        <p className="text-ivory">
          {stone.title} <span className="data ms-1 text-[0.8125rem] text-mist">{stone.sku}</span>
        </p>
      </div>
      {!user._verified ? (
        <p className="text-mist">{t('verifyFirst')}</p>
      ) : (
        <NewConversationForm sku={stone.sku} defaultBody={topic === 'video' ? t('videoRequest') : ''} />
      )}
    </div>
  )
}
