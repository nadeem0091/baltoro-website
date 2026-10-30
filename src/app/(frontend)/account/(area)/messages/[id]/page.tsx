import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { Conversation } from '@/components/marketplace/Conversation'
import { Thumb } from '@/components/selling/Thumb'
import { markThreadRead } from '@/lib/marketplace/conversations'
import { threadFor, threadMessages } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Conversation', robots: { index: false } }

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  // Not a participant: nothing comes back, so this is a plain 404
  const thread = await threadFor(payload, user, id)
  if (!thread) notFound()
  const [messages, t] = await Promise.all([threadMessages(payload, user, id), getTranslations('market.messages')])
  await markThreadRead(payload, { user, threadId: id })

  return (
    <div>
      <Link href="/account/messages" className="text-[0.875rem] text-glacier underline-offset-4 hover:underline">
        {t('all')}
      </Link>
      <div className="mt-6 mb-8 grid grid-cols-[64px_minmax(0,1fr)] items-center gap-4">
        <Thumb src={thread.stone?.image ?? null} color={thread.stone?.color ?? '#C6A15B'} />
        <div className="min-w-0">
          <h1 className="font-display text-[1.75rem] leading-tight text-ivory">{thread.counterpart}</h1>
          {thread.stone?.href ? (
            <Link href={thread.stone.href} className="text-[0.9375rem] text-mist hover:text-ivory">
              {thread.stone.title} <span className="data ms-1 text-[0.8125rem]">{thread.stone.sku}</span>
            </Link>
          ) : (
            <p className="text-[0.9375rem] text-mist">{thread.subject}</p>
          )}
        </div>
      </div>
      <Conversation threadId={id} initial={messages ?? []} counterpart={thread.counterpart} />
      <p className="mt-8 text-[0.8125rem]">
        <Link href={`/account/report?kind=thread&target=${id}`} className="text-mist underline-offset-4 hover:text-ivory hover:underline">
          {t('report')}
        </Link>
      </p>
    </div>
  )
}
