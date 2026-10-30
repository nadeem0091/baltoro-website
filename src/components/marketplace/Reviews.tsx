import type { ReactNode } from 'react'

import type { ReviewView } from '@/lib/marketplace/views'

/** Five small facets, filled to the rating. Read out as text for screen readers. */
export function Stars({ value, size = 12 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} width={size} height={size} viewBox="0 0 12 12" aria-hidden>
          <path d="M6 1 11 6 6 11 1 6Z" fill={n <= Math.round(value) ? 'var(--gold)' : 'none'} stroke="var(--gold)" strokeOpacity={0.6} strokeWidth="0.8" />
        </svg>
      ))}
    </span>
  )
}

const fmt = (s: string) => new Date(s).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

export function ReviewList({ reviews, renderAfter }: { reviews: ReviewView[]; renderAfter?: (r: ReviewView) => ReactNode }) {
  return (
    <ul className="border-t border-hairline">
      {reviews.map((r) => (
        <li key={r.id} className="border-b border-hairline py-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Stars value={r.rating} />
            <span className="text-ivory">{r.name}</span>
            <span className="text-[0.8125rem] text-mist-dim">{fmt(r.at)}</span>
          </div>
          {r.accuracy || r.communication || r.shipping ? (
            <p className="data mt-2 text-[0.75rem] text-mist">
              {[r.accuracy ? `Accuracy ${r.accuracy}/5` : null, r.communication ? `Communication ${r.communication}/5` : null, r.shipping ? `Shipping ${r.shipping}/5` : null]
                .filter(Boolean)
                .join('   ')}
            </p>
          ) : null}
          {r.comment ? <p className="mt-3 max-w-[65ch] text-ivory">{r.comment}</p> : null}
          {r.reply ? (
            <div className="mt-4 max-w-[60ch] border-s border-gold/40 ps-4">
              <p className="text-[0.8125rem] text-mist">Seller&rsquo;s reply</p>
              <p className="mt-1 text-[0.9375rem] text-ivory">{r.reply}</p>
            </div>
          ) : null}
          {renderAfter?.(r)}
        </li>
      ))}
    </ul>
  )
}
