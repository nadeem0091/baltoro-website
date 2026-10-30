'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useState, useTransition } from 'react'

import { duplicateListingAction, listingStatusAction } from '@/app/(frontend)/actions/selling'

/** Edit, pause/resume, mark sold, duplicate: one row of small actions per listing. */
export function ListingActions({ id, status }: { id: number; status: string }) {
  const t = useTranslations('selling.listings')
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  const run = (to: 'paused' | 'live' | 'sold') =>
    start(async () => {
      if (to === 'sold' && !window.confirm(t('confirmSold'))) return
      const r = await listingStatusAction(id, to)
      setError(r.status === 'error' ? r.message : '')
    })
  const link = 'min-h-11 inline-flex items-center text-[0.875rem] text-glacier underline-offset-4 hover:underline disabled:opacity-50'

  return (
    <div className="flex flex-wrap items-center gap-x-5">
      {!['reserved', 'sold', 'rejected'].includes(status) ? (
        <Link href={`/account/selling/listings/${id}`} className={link}>
          {t('edit')}
        </Link>
      ) : null}
      {status === 'live' ? (
        <button type="button" disabled={pending} className={link} onClick={() => run('paused')}>
          {t('pause')}
        </button>
      ) : null}
      {status === 'paused' ? (
        <button type="button" disabled={pending} className={link} onClick={() => run('live')}>
          {t('resume')}
        </button>
      ) : null}
      {status === 'live' || status === 'paused' ? (
        <button type="button" disabled={pending} className={link} onClick={() => run('sold')}>
          {t('markSold')}
        </button>
      ) : null}
      <button type="button" disabled={pending} className={link} onClick={() => start(() => duplicateListingAction(id))}>
        {t('duplicate')}
      </button>
      {error ? (
        <p role="alert" className="w-full text-[0.875rem] text-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
