import configPromise from '@payload-config'
import { getTranslations } from 'next-intl/server'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import type { ReactNode } from 'react'

import { SellingNav } from '@/components/selling/SellingNav'
import { mySellerProfile } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

/** Seller area (spec 9.5): only for approved sellers; everyone else goes to the application. */
export default async function ShopLayout({ children }: { children: ReactNode }) {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const profile = await mySellerProfile(payload, user)
  if (!profile) redirect('/account/selling/apply')
  const t = await getTranslations('selling.nav')

  const items = [
    { href: '/account/selling', label: t('overview') },
    { href: '/account/selling/listings', label: t('listings') },
    { href: '/account/messages', label: t('messages') },
    { href: '/account/selling/offers', label: t('offers') },
    { href: '/account/quotes', label: t('quotes') },
    { href: '/account/selling/deals', label: t('deals') },
    { href: '/account/selling/earnings', label: t('earnings') },
    { href: '/account/selling/reviews', label: t('reviews') },
    { href: '/account/selling/storefront', label: t('storefront') },
    { href: '/account/selling/payout', label: t('payout') },
    { href: '/account/selling/help', label: t('help') },
  ]

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="font-display text-[1.75rem] leading-tight text-ivory">{profile.shopName}</p>
        <p className="text-[0.875rem] text-mist">
          {profile.status !== 'active' ? (
            <span className="text-error">{t('suspended')}</span>
          ) : (
            <>
              {profile.verified ? <span className="text-glacier">{t('verified')}</span> : null}
              <span className="ms-3">{profile.level === 'trusted' ? t('levelTrusted') : t('levelNew')}</span>
            </>
          )}
        </p>
      </div>
      <SellingNav items={items} label={t('label')} />
      {children}
    </div>
  )
}
