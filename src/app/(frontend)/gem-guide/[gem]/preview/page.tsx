import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { GuideArticle } from '@/components/reading/GuideArticle'
import { getGuide } from '@/lib/guide'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Guide preview', robots: { index: false, follow: false } }

/** Staff preview of a guide, draft or published, before the Owner publishes it. */
export default async function GuidePreviewPage({ params }: { params: Promise<{ gem: string }> }) {
  const user = await currentUser()
  if (!user?.roles?.some((r) => r === 'owner' || r === 'staff')) notFound()
  const g = await getGuide((await params).gem)
  if (!g || g.status === 'none') notFound()
  return <GuideArticle g={g} draft={g.status !== 'published'} />
}
