import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'

import { PayoutMethodForm } from '@/components/selling/SellerForms'
import { mySellerProfile } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Payout details', robots: { index: false } }

export default async function PayoutPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const profile = (await mySellerProfile(payload, user))!
  const t = await getTranslations('selling.payout')
  // Only the masked label is shown, never the full account number
  const pmId = typeof profile.payoutMethod === 'object' ? profile.payoutMethod?.id : profile.payoutMethod
  const current = pmId
    ? await payload.findByID({ collection: 'payout-methods', id: pmId, depth: 0, overrideAccess: true, select: { label: true, accountName: true } })
    : null

  return (
    <div className="grid gap-10">
      <div>
        <h1 className="mb-3 text-d3 text-ivory">{t('title')}</h1>
        <p className="max-w-[60ch] text-mist">{t('intro')}</p>
      </div>
      <div className="border border-hairline p-6">
        <p className="label text-mist">{t('current')}</p>
        {current ? (
          <p className="mt-3 text-ivory">
            <span className="data">{current.label}</span>
            <span className="ms-3 text-mist">{current.accountName}</span>
          </p>
        ) : (
          <p className="mt-3 text-mist">{t('noneYet')}</p>
        )}
      </div>
      <section aria-labelledby="change">
        <h2 id="change" className="mb-3 font-display text-[1.75rem] text-ivory">
          {t('change')}
        </h2>
        <p className="mb-8 max-w-[60ch] text-[0.9375rem] text-mist">{t('changeNote')}</p>
        <PayoutMethodForm />
      </section>
    </div>
  )
}
