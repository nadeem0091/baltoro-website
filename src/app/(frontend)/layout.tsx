import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { getLocale, getTranslations } from 'next-intl/server'
import React from 'react'

import { Analytics } from '@/components/layout/Analytics'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { BrandSprite } from '@/components/brand/Sprite'
import { ClientMessages } from '@/i18n/ClientMessages'
import { SheenListener } from '@/components/motion/SheenListener'
import { SmoothScroll } from '@/components/motion/SmoothScroll'
import { SiteStateProvider } from '@/components/layout/SiteState'
import { WhatsAppButton } from '@/components/layout/WhatsAppButton'
import { getDisplayRates, getSiteSettings } from '@/lib/settings'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { cn } from '@/utilities/ui'

import './globals.css'

// Fonts are bundled with the site (SIL OFL): no request to Google at build or view time.
const display = localFont({
  src: [
    { path: '../fonts/cormorant-garamond-latin-wght-normal.woff2', weight: '300 700', style: 'normal' },
    { path: '../fonts/cormorant-garamond-latin-wght-italic.woff2', weight: '300 700', style: 'italic' },
  ],
  variable: '--font-cormorant',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
})
const sans = localFont({
  src: '../fonts/jost-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-jost',
  display: 'swap',
  fallback: ['Futura', 'Avenir Next', 'sans-serif'],
})
const mono = localFont({
  src: [
    { path: '../fonts/ibm-plex-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/ibm-plex-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-plex-mono',
  display: 'swap',
  fallback: ['Consolas', 'monospace'],
})

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, locale, t, rates] = await Promise.all([
    getSiteSettings(),
    getLocale(),
    getTranslations('common'),
    getDisplayRates(),
  ])
  const announce = Boolean(settings.announcement?.enabled && settings.announcement.text)

  return (
    <html
      lang={locale}
      dir="ltr"
      className={cn(display.variable, sans.variable, mono.variable, !announce && 'no-announce')}
    >
      <body className="grain">
        <BrandSprite />
        <a
          href="#main"
          className="sr-only-focusable fixed top-3 left-3 z-[70] bg-gold px-4 py-2 text-obsidian"
        >
          {t('skipToContent')}
        </a>
        {/* Public pages: only the shared texts; areas with translated forms add theirs */}
        <ClientMessages sections={['common']}>
          <SiteStateProvider rates={rates} defaultCurrency={settings.defaultCurrency ?? 'USD'}>
          <SmoothScroll>
            <AnnouncementBar announcement={settings.announcement} />
            <Header />
            <main id="main" className="flex-1 pt-[var(--header-total)]">
              {children}
            </main>
            <Footer />
            {settings.whatsapp ? <WhatsAppButton number={settings.whatsapp} /> : null}
          </SmoothScroll>
          </SiteStateProvider>
        </ClientMessages>
        <SheenListener />
        <Analytics />
      </body>
    </html>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const title = `${settings.brandName} · ${settings.descriptor}`
  return {
    metadataBase: new URL(getServerSideURL()),
    title: { default: title, template: `%s · ${settings.brandName}` },
    description: settings.heroIntro ?? undefined,
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
      ],
      apple: '/apple-touch-icon.png',
    },
    openGraph: mergeOpenGraph({ siteName: settings.brandName }),
  }
}

export const viewport: Viewport = {
  themeColor: '#0A0A0C',
  colorScheme: 'dark',
}
