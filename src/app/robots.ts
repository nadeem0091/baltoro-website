import type { MetadataRoute } from 'next'

import { getServerSideURL } from '@/utilities/getURL'

/** robots.txt (spec 13): public pages only; private and per-person pages are never crawled. */
export default function robots(): MetadataRoute.Robots {
  const base = getServerSideURL()
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api', '/l/', '/account', '/cart', '/next', '/search', '/trade/catalog', '/trade/stones', '/trade/quote', '/trade/price-list', '/trade/apply', '/gem-guide/*/preview'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  }
}
