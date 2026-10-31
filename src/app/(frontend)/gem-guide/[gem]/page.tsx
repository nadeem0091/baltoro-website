import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { GuideArticle } from '@/components/reading/GuideArticle'
import { JsonLd } from '@/components/seo/JsonLd'
import { getGuide, getGuideIndex } from '@/lib/guide'
import { getServerSideURL } from '@/utilities/getURL'

type Props = { params: Promise<{ gem: string }> }

export const revalidate = 3600

export async function generateStaticParams() {
  return (await getGuideIndex()).filter((g) => g.status === 'published').map((g) => ({ gem: g.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await getGuide((await params).gem)
  if (!g || g.status !== 'published') return {}
  return {
    title: `${g.name}: Gem Guide`,
    description: g.summary ?? g.sections[0]?.text.slice(0, 155),
    alternates: { canonical: `/gem-guide/${g.slug}` },
  }
}

/** Published guides only. Drafts are previewed by staff at /gem-guide/[gem]/preview. */
export default async function GuidePage({ params }: Props) {
  const g = await getGuide((await params).gem)
  if (!g || g.status !== 'published') notFound()
  const url = `${getServerSideURL()}/gem-guide/${g.slug}`
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: `${g.name}: Gem Guide`, about: g.name, description: g.summary ?? undefined, url, mainEntityOfPage: url }} />
      <GuideArticle g={g} />
    </>
  )
}
