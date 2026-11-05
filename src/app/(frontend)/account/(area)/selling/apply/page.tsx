import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { ApplyForm } from '@/components/selling/ApplyForm'
import { commissionFor } from '@/lib/marketplace/listings'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Apply to sell', robots: { index: false } }

export default async function ApplyPage() {
  const user = (await currentUser())!
  if (user.roles?.includes('seller')) redirect('/account/selling')
  const payload = await getPayload({ config: configPromise })
  const t = await getTranslations('selling.apply')
  const [apps, gems, percent] = await Promise.all([
    payload.find({
      collection: 'seller-applications',
      overrideAccess: false,
      user: { ...user, collection: 'users' },
      where: { user: { equals: user.id } },
      sort: '-updatedAt',
      limit: 1,
      depth: 0,
      select: { status: true, decisionNote: true, shopName: true },
    }),
    payload.find({ collection: 'gem-types', where: { menuGem: { equals: true } }, depth: 0, limit: 200, sort: 'order', overrideAccess: false, pagination: false }),
    commissionFor(payload, { level: 'new', commissionOverride: null, isHouse: false }, 'faceted'),
  ])
  const app = apps.docs[0]

  return (
    <div>
      <h1 className="mb-4 text-d3 text-ivory">{t('title')}</h1>

      {!user._verified ? (
        <p className="border border-hairline p-8 text-mist">{t('verifyFirst')}</p>
      ) : app?.status === 'submitted' ? (
        <div className="grid gap-3 border border-hairline p-8">
          <p className="text-ivory">{t('waiting', { shop: app.shopName })}</p>
          <p className="text-mist">{t('waitingNote')}</p>
        </div>
      ) : (
        <>
          {app?.status === 'more_info' ? (
            <div className="mb-10 max-w-[60ch] border-s-2 border-gold ps-4">
              <p className="text-ivory">{t('moreInfo')}</p>
              {app.decisionNote ? <p className="mt-2 text-ivory/90">{app.decisionNote}</p> : null}
            </div>
          ) : app?.status === 'rejected' ? (
            <div className="mb-10 max-w-[60ch] border-s-2 border-graphite ps-4">
              <p className="text-ivory">{t('rejected')}</p>
              {app.decisionNote ? <p className="mt-2 text-mist">{app.decisionNote}</p> : null}
            </div>
          ) : null}
          <div className="mb-12 grid max-w-3xl gap-4 text-ivory/90">
            <p>{t('intro1')}</p>
            <p>{t('intro2', { percent })}</p>
            <p className="text-[0.9375rem] text-mist">
              {t('intro3')}{' '}
              <Link href="/secure-deal" className="text-glacier underline-offset-4 hover:underline">
                {t('secureDealLink')}
              </Link>
            </p>
          </div>
          <ApplyForm gems={gems.docs.map((g) => ({ id: g.id, name: g.name }))} defaults={{ phone: user.phone ?? '' }} />
        </>
      )}
    </div>
  )
}
