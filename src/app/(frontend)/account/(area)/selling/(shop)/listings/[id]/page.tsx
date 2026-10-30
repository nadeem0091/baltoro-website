import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { ListingWizard } from '@/components/selling/ListingWizard'
import { myListing, mySellerProfile } from '@/lib/marketplace/views'
import { wizardInitial, wizardOptions } from '@/lib/marketplace/wizard'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Edit listing', robots: { index: false } }

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  // Read as this seller: someone else's listing simply isn't found
  const [stone, profile, t] = await Promise.all([myListing(payload, user, id), mySellerProfile(payload, user), getTranslations('selling.wizard')])
  if (!stone || !profile) notFound()
  const locked = ['reserved', 'sold', 'rejected'].includes(stone.status)
  return (
    <>
      <h1 className="mb-3 text-d3 text-ivory">{stone.title ?? t('titleEdit')}</h1>
      {stone.moderation?.note && (stone.status === 'changes' || stone.status === 'rejected') ? (
        <p className="mb-8 max-w-[60ch] border-s-2 border-gold ps-4 text-ivory">
          {t('noteFromBaltoro')}: {stone.moderation.note}
        </p>
      ) : (
        <div className="mb-8" />
      )}
      {locked ? <p className="text-mist">{t('locked')}</p> : <ListingWizard options={await wizardOptions(payload, profile)} initial={wizardInitial(stone)} />}
    </>
  )
}
