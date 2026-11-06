import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { GuideArticle } from '@/components/guide/GuideArticle'
import { JsonLd } from '@/components/seo/JsonLd'
import { getGuideIndex, getPublishedGuide } from '@/lib/guide'
import { getServerSideURL } from '@/utilities/getURL'

import { guideExtras, guideJsonLd } from './guide-data'

type Props = { params: Promise<{ gem: string }> }

export const revalidate = 3600

export async function generateStaticParams() {
  return (await getGuideIndex()).filter((g) => g.status === 'published').map((g) => ({ gem: g.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await getPublishedGuide((await params).gem)
  if (!g) return {}
  return {
    title: `${g.name}: Gem Guide`,
    description: g.summary ?? g.about?.slice(0, 155),
    alternates: { canonical: `/gem-guide/${g.slug}` },
  }
}

/** Published guides only. Drafts and guides in review are previewed by staff at /gem-guide/[gem]/preview. */
export default async function GuidePage({ params }: Props) {
  const g = await getPublishedGuide((await params).gem)
  if (!g) notFound()
  const base = getServerSideURL()
  const url = `${base}/gem-guide/${g.slug}`
  const { stones, market } = await guideExtras(g)
  return (
    <>
      <JsonLd data={guideJsonLd(g, url, base)} />
      <GuideArticle g={g} stones={stones} market={market} />
    </>
  )
}
