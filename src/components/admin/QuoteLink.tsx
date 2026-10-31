'use client'

import { useDocumentInfo } from '@payloadcms/ui'

/** Quotes are answered on the site (one form for sellers and BALTORO). */
export function QuoteLink() {
  const { id } = useDocumentInfo()
  if (!id) return null
  return (
    <p style={{ border: '1px solid rgba(198,161,91,0.45)', padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
      <a href={`/account/quotes/${id}`} target="_blank" rel="noopener noreferrer">
        Open this request on the site to see it or answer it
      </a>
    </p>
  )
}
