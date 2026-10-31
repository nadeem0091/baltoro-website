import Script from 'next/script'

/**
 * Umami analytics (spec 8 → analytics; Phase 0 plan): cookieless, so no consent
 * banner is needed. Off until NEXT_PUBLIC_UMAMI_WEBSITE_ID is set.
 * - data-exclude-search: query strings are never sent (reset links carry tokens there).
 * - data-domains: only the real site is counted, never localhost or previews.
 */
export function Analytics() {
  const id = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
  if (!id) return null
  const src = process.env.NEXT_PUBLIC_UMAMI_SRC || 'https://cloud.umami.is/script.js'
  const domain = (() => {
    try {
      return new URL(process.env.NEXT_PUBLIC_SERVER_URL ?? '').hostname
    } catch {
      return ''
    }
  })()
  return (
    <Script
      src={src}
      strategy="afterInteractive"
      data-website-id={id}
      data-exclude-search="true"
      {...(domain && domain !== 'localhost' ? { 'data-domains': domain } : {})}
    />
  )
}
