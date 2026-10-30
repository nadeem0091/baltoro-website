import type { Metadata } from 'next'

// Branded OG images are generated per page from Phase 2 on; until then, no default image.
const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  siteName: 'BALTORO',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
  }
}
