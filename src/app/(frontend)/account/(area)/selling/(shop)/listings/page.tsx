import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { getPayload } from 'payload'

import { ListingActions } from '@/components/selling/ListingActions'
import { Thumb } from '@/components/selling/Thumb'
import { ButtonLink } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { formatMoney } from '@/domain/money'
import { myListings } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'
import { cn } from '@/utilities/ui'

export const metadata: Metadata = { title: 'Your listings', robots: { index: false } }

const GROUPS = ['all', 'live', 'pending', 'draft', 'paused', 'sold'] as const

export default async function ListingsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const t = await getTranslations('selling.listings')
  const wanted = (await searchParams).status
  const group = GROUPS.find((g) => g === wanted) ?? 'all'
  const all = await myListings(payload, user)
  const inGroup = (s: string) =>
    group === 'all' ||
    (group === 'pending' ? ['pending', 'changes', 'rejected'].includes(s) : group === 'sold' ? ['sold', 'reserved'].includes(s) : s === group)
  const rows = all.filter((l) => inGroup(l.status))

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-d3 text-ivory">{t('title')}</h1>
        <ButtonLink href="/account/selling/listings/new">{t('add')}</ButtonLink>
      </div>
      <ul className="mb-8 flex flex-wrap gap-x-5 gap-y-1" aria-label={t('filter')}>
        {GROUPS.map((g) => (
          <li key={g}>
            <Link
              href={g === 'all' ? '/account/selling/listings' : `/account/selling/listings?status=${g}`}
              aria-current={g === group ? 'page' : undefined}
              className={cn('inline-flex min-h-11 items-center text-[0.9375rem] text-mist hover:text-ivory', g === group && 'text-ivory underline decoration-gold underline-offset-8')}
            >
              {t(`group.${g}`)}
            </Link>
          </li>
        ))}
      </ul>

      {rows.length ? (
        <ul className="border-t border-hairline">
          {rows.map((l) => (
            <li key={l.id} className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 border-b border-hairline py-5 sm:grid-cols-[80px_minmax(0,1fr)_auto] sm:items-center sm:gap-6">
              <Thumb src={l.image} color={l.color} size={80} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  {l.href ? (
                    <Link href={l.href} className="text-ivory hover:text-gold">
                      {l.title}
                    </Link>
                  ) : (
                    <span className="text-ivory">{l.title}</span>
                  )}
                  <Tag tone={l.status === 'live' ? 'glacier' : l.status === 'changes' || l.status === 'rejected' ? 'gold' : 'quiet'}>{t(`status.${l.status}`)}</Tag>
                </div>
                <p className="data mt-1 text-[0.8125rem] text-mist">
                  {l.sku}
                  {l.price ? <span className="ms-4 text-ivory">{formatMoney(l.price.minor, l.price.currency)}</span> : null}
                  <span className="ms-4">{t('viewsCount', { count: l.views })}</span>
                </p>
                {l.note && (l.status === 'changes' || l.status === 'rejected') ? (
                  <p className="mt-2 border-s border-gold ps-3 text-[0.875rem] text-ivory">
                    {t('noteFromBaltoro')}: {l.note}
                  </p>
                ) : null}
                <div className="mt-1 sm:hidden">
                  <ListingActions id={l.id} status={l.status} />
                </div>
              </div>
              <div className="hidden sm:block">
                <ListingActions id={l.id} status={l.status} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-start gap-5 border border-hairline p-8">
          <p className="text-mist">{group === 'all' ? t('emptyAll') : t('emptyGroup')}</p>
          {group === 'all' ? <ButtonLink href="/account/selling/listings/new">{t('add')}</ButtonLink> : null}
        </div>
      )}
    </div>
  )
}
