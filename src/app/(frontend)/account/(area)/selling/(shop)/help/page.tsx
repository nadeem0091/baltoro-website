import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'

import { mySellerProfile } from '@/lib/marketplace/views'
import { commissionFor } from '@/lib/marketplace/listings'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Help for sellers', robots: { index: false } }

const SECTIONS = ['photos', 'video', 'disclosure', 'shipping', 'fees', 'payouts', 'outside'] as const

export default async function SellerHelpPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const profile = (await mySellerProfile(payload, user))!
  const [t, settings] = await Promise.all([getTranslations('selling.help'), payload.findGlobal({ slug: 'marketplace-settings', depth: 0, overrideAccess: true })])
  const percent = await commissionFor(payload, profile, 'faceted')

  const values = {
    percent,
    inspectionDays: settings.inspectionDays ?? 3,
    shipDays: settings.shipDeadlineDays ?? 3,
    minPhotos: settings.minPhotos ?? 3,
  }

  return (
    <div>
      <h1 className="mb-3 text-d3 text-ivory">{t('title')}</h1>
      <p className="mb-10 max-w-[60ch] text-mist">{t('intro')}</p>
      <div className="grid max-w-[68ch] gap-10">
        {SECTIONS.map((s) => (
          <section key={s} aria-labelledby={`help-${s}`}>
            <h2 id={`help-${s}`} className="mb-3 font-display text-[1.5rem] text-ivory">
              {t(`${s}.title`)}
            </h2>
            <div className="grid gap-3 text-ivory/90">
              {(t.raw(`${s}.body`) as string[]).map((line, i) => (
                <p key={i}>{line.replace(/\{(\w+)\}/g, (_, k: keyof typeof values) => String(values[k] ?? ''))}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
