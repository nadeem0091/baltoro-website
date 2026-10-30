import { useId } from 'react'

/**
 * The BALTORO monogram: K2's ridgeline (summit, shoulders) forms the crown of a
 * cut gem; below the girdle sits the pavilion. Drawn on a 48-unit grid with
 * few, large facets so it stays crisp at 16 px.
 */
export const MONOGRAM_FACETS = {
  crownLeft: '4,30 13,22 17,20 23,6 16,30',
  crownTable: '23,6 16,30 30,30',
  crownRight: '23,6 29,14 33,17 44,30 30,30',
  pavilionLeft: '4,30 16,30 24,44',
  pavilionCenter: '16,30 30,30 24,44',
  pavilionRight: '30,30 44,30 24,44',
} as const

const TONES = {
  crownLeft: '#E4C88F',
  crownTable: '#C6A15B',
  crownRight: '#8E6A2E',
  pavilionLeft: '#7A5C26',
  pavilionCenter: '#D7B574',
  pavilionRight: '#A88343',
} as const

type Props = {
  /** `tone`: faceted gold (logo, favicon). `mono`: one color via currentColor (marks). */
  variant?: 'tone' | 'mono'
  className?: string
  title?: string
}

export function Monogram({ variant = 'tone', className, title }: Props) {
  const maskId = useId()
  const facets = Object.entries(MONOGRAM_FACETS) as [keyof typeof MONOGRAM_FACETS, string][]

  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {variant === 'tone' ? (
        <g stroke="#0A0A0C" strokeWidth="0.9" strokeLinejoin="round">
          {facets.map(([key, points]) => (
            <polygon key={key} points={points} fill={TONES[key]} />
          ))}
        </g>
      ) : (
        <>
          <mask id={maskId}>
            <g fill="#fff" stroke="#000" strokeWidth="1.6" strokeLinejoin="round">
              {facets.map(([key, points]) => (
                <polygon key={key} points={points} />
              ))}
            </g>
          </mask>
          <rect width="48" height="48" fill="currentColor" mask={`url(#${maskId})`} />
        </>
      )}
    </svg>
  )
}
