import 'server-only'

import { getCatalogPage } from '@/lib/catalog/queries'
import { parseFilters } from '@/lib/catalog/filters'
import { getMarketData, type GuideView } from '@/lib/guide'

/** Live stones and BALTORO market data for a guide page (four stones, never auto-advancing). */
export async function guideExtras(g: GuideView) {
  const [page, market] = await Promise.all([
    getCatalogPage({ ...parseFilters(new URLSearchParams()), gem: [g.gem.slug] }),
    getMarketData(g.gem.slug),
  ])
  return { stones: page.stones.slice(0, 4), market }
}

/** Article, breadcrumbs and FAQ structured data: public facts only, never prices. */
export function guideJsonLd(g: GuideView, url: string, base: string) {
  const data: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: `${g.name}: Gem Guide`,
      about: g.name,
      description: g.summary ?? undefined,
      url,
      mainEntityOfPage: url,
      ...(g.lastReviewed ? { dateModified: g.lastReviewed } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Gem Guide', item: `${base}/gem-guide` },
        { '@type': 'ListItem', position: 2, name: g.name, item: url },
      ],
    },
  ]
  if (g.faq.length) {
    data.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    })
  }
  return data
}
