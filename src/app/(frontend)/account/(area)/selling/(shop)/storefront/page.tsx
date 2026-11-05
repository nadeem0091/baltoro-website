import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { getPayload } from 'payload'

import { StorefrontForm } from '@/components/selling/SellerForms'
import { mySellerProfile } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'
import type { Media } from '@/payload-types'

export const metadata: Metadata = { title: 'Storefront', robots: { index: false } }

const pic = (m: unknown) => (m && typeof m === 'object' && (m as Media).url ? { id: (m as Media).id, url: (m as Media).url! } : null)

export default async function StorefrontPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const profile = (await mySellerProfile(payload, user))!
  const [gems, t] = await Promise.all([
    payload.find({ collection: 'gem-types', where: { menuGem: { equals: true } }, depth: 0, limit: 200, sort: 'order', overrideAccess: false, pagination: false }),
    getTranslations('selling.storefront'),
  ])
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-d3 text-ivory">{t('title')}</h1>
        <Link href={`/sellers/${profile.slug}`} className="text-[0.9375rem] text-glacier underline-offset-4 hover:underline">
          {t('view')}
        </Link>
      </div>
      <p className="mb-10 max-w-[60ch] text-mist">{t('intro')}</p>
      <StorefrontForm
        gems={gems.docs.map((g) => ({ id: g.id, name: g.name }))}
        initial={{
          tagline: profile.tagline ?? '',
          about: profile.about ?? '',
          specialties: (profile.specialties ?? []).map((s) => (typeof s === 'object' ? s.id : s)),
          logo: pic(profile.logo),
          banner: pic(profile.banner),
        }}
      />
    </div>
  )
}
