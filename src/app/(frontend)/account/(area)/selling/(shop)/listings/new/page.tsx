import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'

import { ListingWizard } from '@/components/selling/ListingWizard'
import { mySellerProfile } from '@/lib/marketplace/views'
import { wizardInitial, wizardOptions } from '@/lib/marketplace/wizard'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Add a stone', robots: { index: false } }

export default async function NewListingPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const profile = (await mySellerProfile(payload, user))!
  const [options, t] = await Promise.all([wizardOptions(payload, profile), getTranslations('selling.wizard')])
  return (
    <>
      <h1 className="mb-8 text-d3 text-ivory">{t('titleNew')}</h1>
      <ListingWizard options={options} initial={wizardInitial(null)} />
    </>
  )
}
