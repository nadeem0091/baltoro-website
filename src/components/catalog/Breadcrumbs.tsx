import Link from 'next/link'

import { JsonLd } from '@/components/seo/JsonLd'
import { getServerSideURL } from '@/utilities/getURL'

export type Crumb = { name: string; href: string }

/** "Collection › Quartz › Amethyst", with BreadcrumbList structured data (Update 02+03 B3). */
export function Breadcrumbs({ crumbs, className }: { crumbs: Crumb[]; className?: string }) {
  const site = getServerSideURL()
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: site + c.href })),
        }}
      />
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-mist">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <li key={c.href} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="text-ivory">
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.href} className="hover:text-ivory">
                    {c.name}
                  </Link>
                  <span aria-hidden className="text-mist-dim">
                    ›
                  </span>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
