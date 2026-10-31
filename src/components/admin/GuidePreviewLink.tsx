'use client'

import { useFormFields } from '@payloadcms/ui'

/** Opens the Gem Guide page as visitors will see it (drafts are visible to staff only). */
export function GuidePreviewLink() {
  const slug = useFormFields(([fields]) => fields.slug?.value as string | undefined)
  if (!slug) return null
  return (
    <p style={{ margin: '0 0 1rem' }}>
      <a href={`/gem-guide/${slug}/preview`} target="_blank" rel="noopener noreferrer">
        Preview this guide on the site
      </a>
    </p>
  )
}
