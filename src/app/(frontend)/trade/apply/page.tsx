import configPromise from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { TradeApplyForm } from '@/components/trade/TradeForms'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Apply for trade access', robots: { index: false } }

export default async function TradeApplyPage() {
  const user = await currentUser()
  if (!user) redirect('/account/sign-in?next=/trade/apply')
  if (user.roles?.includes('trade')) redirect('/trade/catalog')
  const payload = await getPayload({ config: configPromise })
  const [apps, gems] = await Promise.all([
    payload.find({
      collection: 'trade-applications',
      overrideAccess: false,
      user: { ...user, collection: 'users' },
      where: { user: { equals: user.id } },
      sort: '-updatedAt',
      limit: 1,
      depth: 0,
      select: { status: true, decisionNote: true, businessName: true },
    }),
    payload.find({ collection: 'gem-types', where: { menuGem: { equals: true } }, depth: 0, limit: 200, sort: 'order', overrideAccess: false, pagination: false }),
  ])
  const app = apps.docs[0]

  return (
    <div className="container-x grid gap-10 pt-10 pb-24 lg:grid-cols-12 lg:pt-16">
      <div className="lg:col-span-4">
        <Link href="/trade" className="text-[0.875rem] text-glacier underline-offset-4 hover:underline">
          About BALTORO Trade
        </Link>
        <h1 className="mt-4 text-d2 text-ivory">Apply for trade access</h1>
        <p className="mt-6 max-w-[40ch] text-mist">
          For businesses that buy gemstones to set, cut or resell. We review each application by hand, usually within a few working days.
        </p>
      </div>
      <div className="min-w-0 lg:col-span-8">
        {!user._verified ? (
          <p className="border border-hairline p-8 text-mist">Please confirm your email address first. Check your inbox for the link.</p>
        ) : app?.status === 'submitted' ? (
          <div className="grid gap-3 border border-hairline p-8">
            <p className="text-ivory">Your application for {app.businessName} is with BALTORO.</p>
            <p className="text-mist">We will email you when it is reviewed.</p>
          </div>
        ) : (
          <>
            {app?.status === 'more_info' || app?.status === 'rejected' ? (
              <div className="mb-10 max-w-[60ch] border-s-2 border-gold ps-4">
                <p className="text-ivory">
                  {app.status === 'more_info' ? 'BALTORO needs a little more information. Please read the note and send your application again.' : 'Your earlier application was not accepted.'}
                </p>
                {app.decisionNote ? <p className="mt-2 text-ivory/90">{app.decisionNote}</p> : null}
              </div>
            ) : null}
            <TradeApplyForm gems={gems.docs.map((g) => ({ id: g.id, name: g.name }))} />
          </>
        )}
      </div>
    </div>
  )
}
