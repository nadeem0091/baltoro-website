import configPromise from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import { removeFromQuoteList } from '@/app/(frontend)/actions/trade'
import { QuoteRequestForm } from '@/components/trade/TradeForms'
import { readQuoteList } from '@/lib/cart'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Quote list', robots: { index: false } }

export default async function QuoteListPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const ids = await readQuoteList()
  const res = ids.length
    ? await payload.find({
        collection: 'stones',
        overrideAccess: false,
        user: { ...user, collection: 'users' },
        where: { and: [{ id: { in: ids } }, { status: { equals: 'live' } }] },
        depth: 1,
        limit: 40,
        select: { title: true, sku: true, seller: true },
        populate: { 'seller-profiles': { shopName: true, isHouse: true } },
      })
    : { docs: [] }
  const items = res.docs.map((d) => ({
    id: d.id,
    title: d.title ?? '',
    sku: d.sku ?? '',
    seller: typeof d.seller === 'object' && d.seller ? (d.seller.isHouse ? 'BALTORO' : d.seller.shopName) : '',
  }))

  return (
    <div className="max-w-4xl">
      <h1 className="text-d2 text-ivory">Quote list</h1>
      <p className="mt-4 mb-10 max-w-[60ch] text-mist">Ask for your best price on several stones at once. Add a quantity or size if you need part of a parcel or a matching set.</p>
      {items.length ? (
        <>
          <ul className="mb-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.875rem] text-mist">
            {items.map((i) => (
              <li key={i.id} className="flex items-center gap-2">
                <span className="text-ivory">{i.sku}</span> {i.seller}
                <form action={removeFromQuoteList}>
                  <input type="hidden" name="id" value={i.id} />
                  <button type="submit" className="min-h-9 px-1 text-mist underline-offset-4 hover:text-ivory hover:underline" aria-label={`Remove ${i.title}`}>
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
          <QuoteRequestForm items={items} />
        </>
      ) : (
        <div className="grid justify-items-start gap-4 border border-hairline p-8">
          <p className="text-mist">Your quote list is empty.</p>
          <Link href="/trade/catalog" className="text-glacier underline-offset-4 hover:underline">
            Open the trade catalog
          </Link>
        </div>
      )}
    </div>
  )
}
