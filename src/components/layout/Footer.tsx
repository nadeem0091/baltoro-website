import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { Monogram } from '@/components/brand/Monogram'
import { UrduSignature, Wordmark } from '@/components/brand/Wordmark'
import { getSiteSettings } from '@/lib/settings'
import { getJournalPresence } from '@/lib/videos'

const COLUMNS = [
  {
    key: 'shop',
    links: [
      { key: 'nav.allStones', href: '/collection' },
      { key: 'nav.trade', href: '/trade' },
      { key: 'nav.privateViewing', href: '/private-viewing' },
    ],
  },
  {
    key: 'marketplace',
    links: [
      { key: 'nav.sellers', href: '/sellers' },
      { key: 'footer.secureDeal', href: '/secure-deal' },
      { key: 'footer.sellOnBaltoro', href: '/sell' },
      { key: 'footer.sellToBaltoro', href: '/sell#direct' },
    ],
  },
  {
    key: 'house',
    links: [
      { key: 'nav.story', href: '/our-story' },
      { key: 'nav.origins', href: '/origins' },
      { key: 'nav.guide', href: '/gem-guide' },
      { key: 'nav.journal', href: '/journal', needs: 'stories' },
      { key: 'nav.videos', href: '/videos', needs: 'videos' },
      { key: 'nav.contact', href: '/contact' },
    ],
  },
  {
    key: 'policies',
    links: [
      { key: 'footer.shipping', href: '/policies/shipping' },
      { key: 'footer.returns', href: '/policies/returns' },
      { key: 'footer.authenticity', href: '/policies/authenticity' },
      { key: 'footer.treatments', href: '/policies/treatment-disclosure' },
      { key: 'footer.privacy', href: '/policies/privacy' },
      { key: 'footer.terms', href: '/policies/terms' },
    ],
  },
] as const

export async function Footer() {
  const [settings, t, presence] = await Promise.all([getSiteSettings(), getTranslations(), getJournalPresence()])
  // Journal and Videos appear once something is published: no link to an empty page
  const shown = (l: object) => {
    const needs = 'needs' in l ? l.needs : null
    return needs === 'stories' ? presence.stories + presence.videos > 0 : needs === 'videos' ? presence.videos > 0 : true
  }
  const whatsapp = settings.whatsapp?.replace(/\D/g, '')
  const contacts = [
    whatsapp && {
      key: 'whatsapp',
      value: (
        <a className="data text-ivory hover:text-gold" href={`https://wa.me/${whatsapp}`} rel="noopener">
          +{whatsapp}
        </a>
      ),
    },
    settings.email && {
      key: 'email',
      value: (
        <a className="text-ivory hover:text-gold" href={`mailto:${settings.email}`}>
          {settings.email}
        </a>
      ),
    },
    settings.phone && { key: 'phone', value: <span className="data text-ivory">{settings.phone}</span> },
    settings.address && {
      key: 'visit',
      value: <span className="whitespace-pre-line text-ivory">{settings.address}</span>,
    },
  ].filter((c): c is { key: string; value: React.JSX.Element } => Boolean(c))
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-hairline bg-obsidian">
      <div aria-hidden className="absolute inset-0 bg-[url('/brand/contours-gold.svg')] bg-cover bg-center opacity-60" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-obsidian via-obsidian/80 to-obsidian/40" />

      <div className="container-x relative grid gap-14 pt-20 pb-10 lg:grid-cols-12 lg:gap-10 lg:pt-28">
        <div className="lg:col-span-4">
          <Monogram className="size-11" />
          <Wordmark label={settings.brandName} className="mt-7 h-[18px] w-auto text-ivory" />
          <p className="label mt-3 text-mist">{settings.descriptor}</p>
          <p className="mt-8 max-w-[22ch] font-display text-[1.75rem] leading-[1.1] font-light text-ivory italic">
            {settings.tagline}
          </p>
          <UrduSignature className="mt-8 h-9 w-auto text-gold/80" />
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-8">
          {COLUMNS.map((col) => (
            <div key={col.key}>
              <p className="label mb-5 text-gold">{t(`footer.${col.key}`)}</p>
              <ul className="grid gap-3 text-[0.9375rem]">
                {col.links.filter(shown).map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-mist transition-colors hover:text-ivory">
                      {t(l.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Only the contact details that are filled in: never an admin hint on the public site */}
        {contacts.length > 0 ? (
          <address className="grid gap-6 border-t border-hairline pt-10 text-[0.9375rem] not-italic sm:grid-cols-2 lg:col-span-12 lg:grid-cols-4">
            {contacts.map((c) => (
              <div key={c.key}>
                <p className="label mb-2 text-mist">{t(`footer.${c.key}`)}</p>
                {c.value}
              </div>
            ))}
          </address>
        ) : null}

        <div className="flex flex-col gap-4 border-t border-hairline pt-8 text-[0.8125rem] text-mist-dim sm:flex-row sm:items-center sm:justify-between lg:col-span-12">
          <p>{t('footer.rights', { year, brand: settings.brandName })}</p>
          <p>{t('common.approximatePrices')}</p>
          {settings.socials?.length ? (
            <ul className="flex gap-5">
              {settings.socials.map((s) => (
                <li key={s.id ?? s.url}>
                  <a href={s.url} rel="noopener me" className="capitalize hover:text-ivory">
                    {s.network}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
