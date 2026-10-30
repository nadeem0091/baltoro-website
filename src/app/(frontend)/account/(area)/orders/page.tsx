import type { Metadata } from 'next'

import { OrderRow } from '@/components/account/OrderParts'
import { myOrders } from '@/lib/account'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Orders', robots: { index: false } }

export default async function OrdersPage() {
  const user = (await currentUser())!
  const orders = await myOrders(user)
  return (
    <>
      <h1 className="mb-8 text-d3 text-ivory">Orders</h1>
      {orders.length ? (
        <ul className="border-t border-hairline">
          {orders.map((o) => (
            <OrderRow key={o.id} order={o} />
          ))}
        </ul>
      ) : (
        <p className="text-mist">No orders yet.</p>
      )}
    </>
  )
}
