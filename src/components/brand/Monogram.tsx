import { useId } from 'react'

import { MONOGRAM_FACETS, MONOGRAM_TONES } from './monogram-shape'
import { SPRITE, SpriteIcon } from './Sprite'

export { MONOGRAM_FACETS, MONOGRAM_TONES } from './monogram-shape'

type Props = {
  /** `tone`: faceted gold (logo, favicon). `mono`: one color via currentColor (marks). */
  variant?: 'tone' | 'mono'
  className?: string
  title?: string
  /** Draw it here instead of using the page's sprite (admin pages have no sprite). */
  inline?: boolean
}

export function Monogram({ variant = 'tone', className, title, inline }: Props) {
  if (!inline) {
    return (
      <SpriteIcon
        id={variant === 'tone' ? SPRITE.monogram : SPRITE.monogramMono}
        viewBox="0 0 48 48"
        className={className}
        label={title}
      />
    )
  }
  return <InlineMonogram variant={variant} className={className} title={title} />
}

function InlineMonogram({ variant, className, title }: Omit<Props, 'inline'>) {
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
            <polygon key={key} points={points} fill={MONOGRAM_TONES[key]} />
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
