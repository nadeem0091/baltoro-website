import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { getPayload } from 'payload'

import { SellOfferForm } from '@/components/sell/SellOfferForm'
import { ClientMessages } from '@/i18n/ClientMessages'
import { JsonLd } from '@/components/seo/JsonLd'
import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { ButtonLink } from '@/components/ui/Button'

export const metadata: Metadata = {
  title: 'Sell',
  description: 'Open a seller account and list your stones on BALTORO, or sell your stones directly to BALTORO.',
  alternates: { canonical: '/sell' },
}

export const revalidate = 600

const STEPS = ['apply', 'approved', 'list', 'sold', 'paid'] as const
const MUST = ['nature', 'treatment', 'photos', 'measure'] as const
const FAQ = ['cost', 'where', 'pakistan', 'ship', 'paid', 'urdu'] as const

export default async function SellPage() {
  const payload = await getPayload({ config: configPromise })
  const [t, settings, gems] = await Promise.all([
    getTranslations('sell'),
    payload.findGlobal({ slug: 'marketplace-settings', depth: 0, overrideAccess: true }),
    payload.find({ collection: 'gem-types', where: { menuGem: { equals: true } }, depth: 0, limit: 200, sort: 'order', overrideAccess: false, pagination: false, select: { name: true } }),
  ])
  const values = {
    percent: settings.commissionNew ?? settings.commissionDefault ?? 0,
    inspectionDays: settings.inspectionDays ?? 7,
    shipDays: settings.shipDeadlineDays ?? 3,
  }

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((q) => ({ '@type': 'Question', name: t(`faq.items.${q}.q`), acceptedAnswer: { '@type': 'Answer', text: t(`faq.items.${q}.a`, values) } })),
  }

  return (
    <div className="pb-24">
      <JsonLd data={faqLd} />
      <header className="container-x pt-12 pb-12 lg:pt-20">
        <h1 className="max-w-[16ch] text-d1 text-ivory">{t('title')}</h1>
        <p className="mt-6 max-w-[56ch] text-lede text-mist">{t('intro')}</p>
      </header>

      {/* Two doors: the one decision this page asks you to make */}
      <section aria-label={t('pathsLabel')} className="container-x grid gap-4 md:grid-cols-2">
        {(['list', 'direct'] as const).map((p) => (
          <div
            key={p}
            className="facet-frame grid content-between gap-10 p-7 [--facet-border:color-mix(in_oklab,var(--gold)_30%,transparent)] [--facet-fill:var(--basalt)] [--facet:18px] sm:p-10"
          >
            <div>
              <h2 className="font-display text-[2rem] leading-[1.05] text-ivory sm:text-[2.5rem]">{t(`paths.${p}.title`)}</h2>
              <p className="mt-4 max-w-[44ch] text-ivory/85">{t(`paths.${p}.text`, values)}</p>
              <ul className="mt-6 grid gap-2 text-[0.9375rem] text-mist">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-2 size-1.5 shrink-0 rotate-45 bg-gold" aria-hidden />
                    {t(`paths.${p}.points.${i}`, values)}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <ButtonLink href={p === 'list' ? '/account/selling/apply' : '#direct'} variant={p === 'list' ? 'primary' : 'secondary'} size="lg">
                {t(`paths.${p}.cta`)}
              </ButtonLink>
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="how" className="container-x grid gap-10 pt-24 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="how" className="text-d3 text-ivory">
            {t('how.title')}
          </h2>
          <p className="mt-4 max-w-[36ch] text-mist">{t('how.intro')}</p>
        </div>
        <ol className="grid gap-6 lg:col-span-8">
          {STEPS.map((s, i) => (
            <li key={s} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 border-t border-hairline pt-5">
              <span className="data text-gold">{i + 1}</span>
              <div>
                <p className="text-[1.0625rem] text-ivory">{t(`how.steps.${s}.title`)}</p>
                <p className="mt-1 max-w-[60ch] text-[0.9375rem] text-mist">{t(`how.steps.${s}.text`, values)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="disclose" className="container-x grid gap-10 pt-24 lg:grid-cols-12">
        <h2 id="disclose" className="text-d3 text-ivory lg:col-span-4">
          {t('must.title')}
        </h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
          {MUST.map((m) => (
            <div key={m} className="border-t border-hairline pt-4">
              <dt className="text-[1.0625rem] text-ivory">{t(`must.${m}.title`)}</dt>
              <dd className="mt-2 text-[0.9375rem] text-mist">{t(`must.${m}.text`)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="protect" className="container-x grid gap-10 pt-24 lg:grid-cols-12">
        <h2 id="protect" className="text-d3 text-ivory lg:col-span-4">
          {t('protect.title')}
        </h2>
        <div className="grid max-w-[64ch] gap-4 text-ivory/90 lg:col-span-8">
          <p>{t('protect.p1', values)}</p>
          <p>{t('protect.p2')}</p>
          <p className="text-[0.9375rem] text-mist">
            {t('protect.more')}{' '}
            <Link href="/policies/seller-agreement" className="text-glacier underline-offset-4 hover:underline">
              {t('protect.agreement')}
            </Link>{' '}
            {t('protect.and')}{' '}
            <Link href="/policies/fees" className="text-glacier underline-offset-4 hover:underline">
              {t('protect.fees')}
            </Link>
          </p>
        </div>
      </section>

      <section aria-labelledby="faq" className="container-x grid gap-10 pt-24 lg:grid-cols-12">
        <h2 id="faq" className="text-d3 text-ivory lg:col-span-4">
          {t('faq.title')}
        </h2>
        <div className="lg:col-span-8">
          {FAQ.map((q) => (
            <details key={q} className="group border-t border-hairline py-4 last:border-b">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-ivory [&::-webkit-details-marker]:hidden">
                {t(`faq.items.${q}.q`)}
                <span aria-hidden className="text-gold transition-transform duration-300 ease-gem group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-[64ch] text-[0.9375rem] text-mist">{t(`faq.items.${q}.a`, values)}</p>
            </details>
          ))}
          <div className="mt-10">
            <ButtonLink href="/account/selling/apply">{t('paths.list.cta')}</ButtonLink>
          </div>
        </div>
      </section>

      <section id="direct" aria-labelledby="direct-title" className="container-x mt-24 grid scroll-mt-32 gap-10 border-t border-hairline pt-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="direct-title" className="text-d2 text-ivory">
            {t('direct.title')}
          </h2>
          <p className="mt-5 max-w-[36ch] text-mist">{t('direct.intro')}</p>
          <ul className="mt-6 grid gap-2 text-[0.9375rem] text-mist">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-2 size-1.5 shrink-0 rotate-45 bg-gold" aria-hidden />
                {t(`direct.points.${i}`)}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 lg:col-span-8">
          <ClientMessages sections={['sell']}>
            <SellOfferForm gems={gems.docs.map((g) => ({ id: g.id, name: g.name }))} forms={STONE_FORMS.map((f) => ({ value: f.value, label: f.label }))} />
          </ClientMessages>
        </div>
      </section>
    </div>
  )
}
