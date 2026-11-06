import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { GuideArticle } from '@/components/guide/GuideArticle'
import { getGuideForStaff } from '@/lib/guide'
import { currentUser } from '@/lib/security'

import { guideExtras } from '../guide-data'

export const metadata: Metadata = { title: 'Guide preview', robots: { index: false, follow: false } }

/** Staff preview of a guide, in any status, before the Owner publishes it. */
export default async function GuidePreviewPage({ params }: { params: Promise<{ gem: string }> }) {
  const user = await currentUser()
  if (!user?.roles?.some((r) => r === 'owner' || r === 'staff') || (user.accountStatus && user.accountStatus !== 'active')) notFound()
  const g = await getGuideForStaff((await params).gem)
  if (!g) notFound()
  const { stones, market } = await guideExtras(g)
  return <GuideArticle g={g} draft={g.status !== 'published'} stones={stones} market={market} />
}
