import configPromise from '@payload-config'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import type { ReactNode } from 'react'

import { readQuoteList } from '@/lib/cart'
import { currentUser } from '@/lib/security'
import { tradeContext } from '@/lib/trade/catalog'

/** Trade portal: approved trade buyers only (spec 10). Everyone else goes to the trade page. */
export default async function TradePortalLayout({ children }: { children: ReactNode }) {
  const user = await currentUser()
  if (!user) redirect('/account/sign-in?next=/trade/catalog')
  const payload = await getPayload({ config: configPromise })
  const ctx = await tradeContext(payload, user)
  if (!ctx) redirect('/trade/apply')
  const inList = (await readQuoteList()).length

  return (
    <div className="container-x pt-8 pb-24 lg:pt-12">
      <nav aria-label="Trade" className="mb-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-hairline pb-4">
        <p className="text-[0.875rem] text-mist">
          Trade account <span className="ms-2 text-gold">{ctx.tier.name}</span>
        </p>
        <ul className="flex flex-wrap gap-x-6">
          <li>
            <Link href="/trade/catalog" className="inline-flex min-h-11 items-center text-[0.9375rem] text-ivory hover:text-gold">
              Trade catalog
            </Link>
          </li>
          <li>
            <Link href="/trade/quote" className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-ivory hover:text-gold">
              Quote list {inList ? <span className="data text-[0.8125rem] text-gold">{inList}</span> : null}
            </Link>
          </li>
          <li>
            <Link href="/account/quotes" className="inline-flex min-h-11 items-center text-[0.9375rem] text-ivory hover:text-gold">
              Your quotes
            </Link>
          </li>
        </ul>
      </nav>
      {children}
    </div>
  )
}
