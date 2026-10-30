import Link from 'next/link'

import { buyerStep, label, statusText, type DealState } from '@/domain/deal'
import { formatMoney } from '@/domain/money'
import type { Order } from '@/payload-types'
import { cn } from '@/utilities/ui'

const STEPS = ['Pay BALTORO', 'Shipping', 'You inspect', 'Complete']

/** The four Secure Deal steps, with the current one marked (spec 8). */
export function StepTracker({ state }: { state: DealState }) {
  const current = buyerStep(state)
  if (current === 0) return <p className="label text-mist">{label(state)}</p>
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Secure Deal progress">
      {STEPS.map((s, i) => {
        const n = i + 1
        const done = n < current || (n === 4 && current === 4)
        const now = n === current && current !== 4
        return (
          <li key={s} aria-current={now ? 'step' : undefined} className="grid gap-2">
            <span className={cn('h-0.5', done ? 'bg-gold' : now ? 'bg-glacier' : 'bg-graphite')} />
            <span className={cn('text-[0.75rem] leading-tight sm:text-[0.8125rem]', done || now ? 'text-ivory' : 'text-mist-dim')}>
              {s}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function OrderRow({ order }: { order: Order }) {
  return (
    <li>
      <Link
        href={`/account/orders/${order.orderNumber}`}
        className="grid gap-3 border-b border-hairline py-5 transition-colors hover:bg-basalt sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-8 sm:px-3"
      >
        <span>
          <span className="data block text-ivory">{order.orderNumber}</span>
          <span className="text-[0.875rem] text-mist">
            {(order.items ?? []).map((i) => i.title).join(', ')}
          </span>
        </span>
        <span className="text-[0.875rem] text-mist">{statusText(order.status as DealState)}</span>
        <span className="data text-ivory">{formatMoney(order.total ?? 0, order.currency)}</span>
      </Link>
    </li>
  )
}
