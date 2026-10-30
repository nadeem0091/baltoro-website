import { Monogram } from './Monogram'

/**
 * The three trust marks (spec 4.10). Used the same way everywhere, always with
 * an accessible name, never louder than the stone.
 */

type MarkProps = { className?: string; title?: string }

/** Verified Seller: a hexagonal crystal section with a tick, in glacier. */
export function VerifiedSellerMark({ className, title = 'Verified Seller' }: MarkProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <path
        d="M10 1.6 17.3 5.8v8.4L10 18.4 2.7 14.2V5.8Z"
        fill="none"
        stroke="var(--glacier)"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="m6.6 10.2 2.3 2.3 4.6-4.9"
        fill="none"
        stroke="var(--glacier)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** BALTORO stone: the gold monogram, for stones BALTORO sells itself. */
export function BaltoroStoneMark({ className, title = 'BALTORO stone' }: MarkProps) {
  return (
    <span className={className} role="img" aria-label={title} title={title}>
      <Monogram variant="mono" className="block h-full w-full text-gold" />
    </span>
  )
}

/** BALTORO Verified: a gold seal. The stone was physically inspected by BALTORO. */
export function BaltoroVerifiedMark({ className, title = 'BALTORO Verified' }: MarkProps) {
  const teeth = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2
    const r1 = 9.1
    const r2 = 9.9
    return `M${(10 + r1 * Math.cos(a)).toFixed(2)} ${(10 + r1 * Math.sin(a)).toFixed(2)}L${(10 + r2 * Math.cos(a)).toFixed(2)} ${(10 + r2 * Math.sin(a)).toFixed(2)}`
  }).join('')
  return (
    <svg viewBox="0 0 20 20" className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <path d={teeth} stroke="var(--gold)" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="10" cy="10" r="8.2" fill="none" stroke="var(--gold)" strokeWidth="0.9" />
      <svg x="4.6" y="4.4" width="10.8" height="10.8" viewBox="0 0 48 48">
        <polygon
          points="4,30 13,22 17,20 23,6 29,14 33,17 44,30 24,44"
          fill="var(--gold)"
        />
        <path d="M4 30h40M23 6l-7 24m7-24 7 24" stroke="var(--obsidian)" strokeWidth="2.2" />
      </svg>
    </svg>
  )
}
