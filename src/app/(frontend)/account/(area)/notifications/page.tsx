import type { Metadata } from 'next'
import Link from 'next/link'

import { markNotificationsRead } from '@/app/(frontend)/actions/account'
import { myNotifications } from '@/lib/account'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Notifications', robots: { index: false } }

export default async function NotificationsPage() {
  const user = (await currentUser())!
  const { items, unread } = await myNotifications(user, 100)
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-d3 text-ivory">Notifications</h1>
        {unread ? (
          <form action={markNotificationsRead}>
            <button type="submit" className="min-h-11 text-[0.875rem] text-glacier underline-offset-4 hover:underline">
              Mark all as read
            </button>
          </form>
        ) : null}
      </div>
      {items.length ? (
        <ul className="border-t border-hairline">
          {items.map((n) => (
            <li key={n.id} className="border-b border-hairline py-5">
              <Link href={n.link ?? '/account'} className="grid gap-1 hover:text-gold">
                <span className={n.readAt ? 'text-mist' : 'text-ivory'}>
                  {!n.readAt ? <span aria-hidden className="me-2 inline-block size-1.5 rotate-45 bg-gold align-middle" /> : null}
                  {n.title}
                </span>
                {n.body ? <span className="text-[0.875rem] text-mist">{n.body}</span> : null}
                <span className="data text-[0.75rem] text-mist-dim">
                  {new Date(n.createdAt).toISOString().slice(0, 16).replace('T', ' ')} UTC
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-mist">Nothing yet.</p>
      )}
    </>
  )
}
