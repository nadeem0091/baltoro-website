import type { Metadata } from 'next'
import Link from 'next/link'

import { SellerCard } from '@/components/marketplace/SellerCard'
import { getSellers } from '@/lib/marketplace/directory'
import { cn } from '@/utilities/ui'

export const metadata: Metadata = {
  title: 'Verified sellers',
  description: 'Miners, cutters and dealers whose identity BALTORO has checked. Every sale is protected by Secure Deal.',
  alternates: { canonical: '/sellers' },
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export default async function SellersPage({ searchParams }: Props) {
  const sp = await searchParams
  const filters = {
    country: one(sp.country).slice(0, 60),
    gem: /^[a-z0-9-]{1,60}$/.test(one(sp.gem)) ? one(sp.gem) : '',
    rating: ['4', '4.5'].includes(one(sp.rating)) ? Number(one(sp.rating)) : 0,
  }
  const { sellers, countries, gems } = await getSellers(filters)
  const href = (patch: Partial<Record<'country' | 'gem' | 'rating', string>>) => {
    const next = { country: filters.country, gem: filters.gem, rating: filters.rating ? String(filters.rating) : '', ...patch }
    const q = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString()
    return q ? `/sellers?${q}` : '/sellers'
  }
  const chip = (active: boolean) =>
    cn('inline-flex min-h-11 items-center text-[0.9375rem] hover:text-ivory', active ? 'text-ivory underline decoration-gold underline-offset-8' : 'text-mist')

  return (
    <div className="container-x pt-10 pb-24 lg:pt-16">
      <header className="grid gap-6 border-b border-hairline pb-10 lg:grid-cols-12 lg:pb-14">
        <div className="lg:col-span-7">
          <h1 className="text-d1 text-ivory">Verified sellers</h1>
          <p className="mt-6 max-w-[56ch] text-lede text-mist">
            Miners, cutters and dealers whose identity BALTORO has checked. You pay BALTORO, never the seller directly, and every sale is protected by{' '}
            <Link href="/secure-deal" className="text-glacier underline-offset-4 hover:underline">
              Secure Deal
            </Link>
            .
          </p>
        </div>
      </header>

      <nav aria-label="Filter sellers" className="grid gap-4 border-b border-hairline py-6 text-[0.9375rem]">
        {countries.length ? (
          <div className="flex flex-wrap items-center gap-x-5">
            <span className="label w-24 text-mist">Country</span>
            <Link href={href({ country: '' })} className={chip(!filters.country)}>
              All
            </Link>
            {countries.map((c) => (
              <Link key={c} href={href({ country: c })} className={chip(filters.country === c)}>
                {c}
              </Link>
            ))}
          </div>
        ) : null}
        {gems.length ? (
          <div className="flex flex-wrap items-center gap-x-5">
            <span className="label w-24 text-mist">Specialty</span>
            <Link href={href({ gem: '' })} className={chip(!filters.gem)}>
              All
            </Link>
            {gems.map((g) => (
              <Link key={g.slug} href={href({ gem: g.slug })} className={chip(filters.gem === g.slug)}>
                {g.name}
              </Link>
            ))}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-5">
          <span className="label w-24 text-mist">Rating</span>
          <Link href={href({ rating: '' })} className={chip(!filters.rating)}>
            Any
          </Link>
          <Link href={href({ rating: '4' })} className={chip(filters.rating === 4)}>
            4 and up
          </Link>
          <Link href={href({ rating: '4.5' })} className={chip(filters.rating === 4.5)}>
            4.5 and up
          </Link>
        </div>
      </nav>

      {sellers.length ? (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-6 pt-10 sm:grid-cols-2 lg:grid-cols-3">
          {sellers.map((s) => (
            <li key={s.slug}>
              <SellerCard seller={s} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-start gap-4 pt-10">
          <p className="text-mist">No sellers match these filters.</p>
          <Link href="/sellers" className="text-glacier underline-offset-4 hover:underline">
            Show all sellers
          </Link>
        </div>
      )}
    </div>
  )
}
