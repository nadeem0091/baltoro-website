import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { ReportForm } from '@/components/marketplace/MarketForms'

export const metadata: Metadata = { title: 'Report a problem', robots: { index: false } }

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ kind?: string; target?: string }> }) {
  const { kind, target = '' } = await searchParams
  if ((kind !== 'stone' && kind !== 'thread' && kind !== 'seller') || !/^[A-Za-z0-9-]{1,80}$/.test(target)) notFound()
  const t = await getTranslations('market.report')
  return (
    <div className="max-w-2xl">
      <h1 className="mb-3 text-d3 text-ivory">{t(`title.${kind}`)}</h1>
      <p className="mb-8 max-w-[60ch] text-mist">{t('intro')}</p>
      <ReportForm kind={kind} target={target} back={`/account/report?kind=${kind}&target=${target}`} />
    </div>
  )
}
