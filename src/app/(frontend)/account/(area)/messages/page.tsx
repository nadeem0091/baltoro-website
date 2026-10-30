import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { getPayload } from 'payload'

import { Thumb } from '@/components/selling/Thumb'
import { myThreads } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'
import { cn } from '@/utilities/ui'

export const metadata: Metadata = { title: 'Messages', robots: { index: false } }

const when = (s: string | null) => (s ? new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '')

export default async function MessagesPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const [threads, t] = await Promise.all([myThreads(payload, user), getTranslations('market.messages')])

  return (
    <div>
      <h1 className="mb-3 text-d3 text-ivory">{t('title')}</h1>
      <p className="mb-10 max-w-[60ch] text-mist">{t('intro')}</p>
      {threads.length ? (
        <ul className="border-t border-hairline">
          {threads.map((th) => (
            <li key={th.id}>
              <Link href={`/account/messages/${th.id}`} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 border-b border-hairline py-4 hover:bg-basalt sm:px-3">
                <Thumb src={th.stone?.image ?? null} color={th.stone?.color ?? '#C6A15B'} size={48} />
                <span className="min-w-0">
                  <span className={cn('block truncate', th.unread ? 'text-ivory' : 'text-ivory/80')}>
                    {th.unread ? <span className="me-2 inline-block size-2 rotate-45 bg-gold align-middle" aria-label={t('unread')} /> : null}
                    {th.counterpart}
                    <span className="ms-2 text-[0.8125rem] text-mist">{th.role === 'seller' ? t('asSeller') : t('asBuyer')}</span>
                  </span>
                  <span className="block truncate text-[0.875rem] text-mist">{th.stone?.title ?? th.subject}</span>
                  <span className="block truncate text-[0.8125rem] text-mist-dim">{th.preview}</span>
                </span>
                <span className="data text-[0.75rem] text-mist">{when(th.lastMessageAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border border-hairline p-8 text-mist">{t('empty')}</p>
      )}
    </div>
  )
}
