import Image from 'next/image'
import Link from 'next/link'

import { VerifiedSellerMark } from '@/components/brand/Marks'
import { Tag } from '@/components/ui/Tag'
import type { SellerCardView } from '@/lib/marketplace/views'

import { Stars } from './Reviews'

const since = (s: string) => new Date(s).getFullYear()

/** Monogram from the shop name when there is no logo. */
export function ShopMark({ seller, size = 56 }: { seller: Pick<SellerCardView, 'logo' | 'shopName'>; size?: number }) {
  return (
    <div className="facet-frame relative grid shrink-0 place-items-center overflow-hidden [--facet-border:color-mix(in_oklab,var(--gold)_35%,transparent)] [--facet-fill:var(--basalt)] [--facet:10px]" style={{ width: size, height: size }}>
      {seller.logo ? (
        <Image src={seller.logo} alt="" fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <span className="font-display text-gold" style={{ fontSize: size * 0.42 }} aria-hidden>
          {seller.shopName.slice(0, 1).toUpperCase()}
        </span>
      )}
    </div>
  )
}

export function SellerCard({ seller }: { seller: SellerCardView }) {
  return (
    <Link href={`/sellers/${seller.slug}`} className="group grid h-full content-start gap-5 border border-hairline p-6 transition-colors duration-500 ease-gem hover:border-gold/40">
      <div className="flex items-center gap-4">
        <ShopMark seller={seller} />
        <div className="min-w-0">
          <p className="truncate font-display text-[1.5rem] leading-tight text-ivory group-hover:text-gold">{seller.shopName}</p>
          <p className="truncate text-[0.875rem] text-mist">{[seller.city, seller.country].filter(Boolean).join(', ')}</p>
        </div>
        {seller.isSample ? <Tag tone="quiet" className="ms-auto self-start">Sample</Tag> : null}
      </div>
      {seller.tagline ? <p className="text-[0.9375rem] text-ivory/90">{seller.tagline}</p> : null}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.8125rem] text-mist">
        {seller.verified ? (
          <span className="inline-flex items-center gap-1.5 text-glacier">
            <VerifiedSellerMark className="size-4" /> Verified
          </span>
        ) : null}
        {seller.rating !== null && seller.ratingCount ? (
          <span className="inline-flex items-center gap-2">
            <Stars value={seller.rating} />
            <span className="data">
              {seller.rating.toFixed(1)} ({seller.ratingCount})
            </span>
          </span>
        ) : null}
        <span>
          <span className="data">{seller.sales}</span> sales
        </span>
        <span>Since {since(seller.memberSince)}</span>
      </div>
      {seller.specialties.length ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-mist">
          {seller.specialties.slice(0, 5).map((g) => (
            <li key={g.slug} className="inline-flex items-center gap-1.5">
              <span className="size-2 rotate-45" style={{ background: g.color }} aria-hidden />
              {g.name}
            </li>
          ))}
        </ul>
      ) : null}
    </Link>
  )
}
