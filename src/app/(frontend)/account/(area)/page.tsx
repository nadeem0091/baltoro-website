import type { Metadata } from 'next'
import Link from 'next/link'

import { OrderRow } from '@/components/account/OrderParts'
import { ButtonLink } from '@/components/ui/Button'
import { myNotifications, myOrders } from '@/lib/account'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Your account', robots: { index: false } }

export default async function AccountOverview() {
  const user = (await currentUser())!
  const [orders, notes] = await Promise.all([myOrders(user, 5), myNotifications(user, 5)])
  return (
    <div className="grid gap-14">
      <section aria-labelledby="recent-orders">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h1 id="recent-orders" className="text-d3 text-ivory">
            Recent orders
          </h1>
          {orders.length ? (
            <Link href="/account/orders" className="text-[0.875rem] text-glacier underline-offset-4 hover:underline">
              All orders
            </Link>
          ) : null}
        </div>
        {orders.length ? (
          <ul className="border-t border-hairline">
            {orders.map((o) => (
              <OrderRow key={o.id} order={o} />
            ))}
          </ul>
        ) : (
          <div className="grid justify-items-start gap-5 border border-hairline p-8">
            <p className="text-mist">No orders yet. Every purchase is protected by Secure Deal.</p>
            <ButtonLink href="/collection">Explore the Collection</ButtonLink>
          </div>
        )}
      </section>
      <section aria-labelledby="latest-notes">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 id="latest-notes" className="text-d3 text-ivory">
            Notifications{' '}
            {notes.unread ? <span className="data text-[1rem] text-gold">({notes.unread} new)</span> : null}
          </h2>
          <Link href="/account/notifications" className="text-[0.875rem] text-glacier underline-offset-4 hover:underline">
            All notifications
          </Link>
        </div>
        {notes.items.length ? (
          <ul className="border-y border-hairline">
            {notes.items.map((n) => (
              <li key={n.id} className="py-4">
                <Link href={n.link ?? '/account'} className="block hover:text-gold">
                  <span className={n.readAt ? 'text-mist' : 'text-ivory'}>{n.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-mist">Nothing yet.</p>
        )}
      </section>
      {!user.phone ? (
        <p className="text-[0.9375rem] text-mist">
          Add a phone or WhatsApp number in{' '}
          <Link href="/account/settings" className="text-glacier underline-offset-4 hover:underline">
            Settings
          </Link>{' '}
          so couriers can reach you.
        </p>
      ) : null}
    </div>
  )
}
