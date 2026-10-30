import { getRequestConfig } from 'next-intl/server'

// English at launch. Urdu (RTL), then Arabic and Simplified Chinese, come later (spec 5).
export const LOCALES = ['en'] as const
export const DEFAULT_LOCALE = 'en'

export default getRequestConfig(async () => {
  const locale = DEFAULT_LOCALE
  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  }
})
