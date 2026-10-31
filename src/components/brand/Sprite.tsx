import { MONOGRAM_FACETS, MONOGRAM_TONES } from './monogram-shape'

/** Ids of the shapes in the page's brand sprite. */
export const SPRITE = {
  monogram: 'bt-monogram',
  monogramMono: 'bt-monogram-mono',
  verifiedSeller: 'bt-verified-seller',
  baltoroVerified: 'bt-baltoro-verified',
  check: 'bt-check',
} as const

const facets = Object.entries(MONOGRAM_FACETS) as [keyof typeof MONOGRAM_FACETS, string][]

const teeth = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2
  const [r1, r2] = [9.1, 9.9]
  return `M${(10 + r1 * Math.cos(a)).toFixed(2)} ${(10 + r1 * Math.sin(a)).toFixed(2)}L${(10 + r2 * Math.cos(a)).toFixed(2)} ${(10 + r2 * Math.sin(a)).toFixed(2)}`
}).join('')

/**
 * The small brand marks drawn once per page (Update 02+03 A1). The monogram and trust
 * marks repeat many times on listing pages; each copy is now a short <use> of these.
 * (The large wordmark and Urdu outlines live in the cached /marks.svg file instead.)
 * Not display:none, which would break the monogram's mask in some browsers.
 */
export function BrandSprite() {
  return (
    <svg aria-hidden width="0" height="0" focusable="false" style={{ position: 'absolute', overflow: 'hidden' }}>
      <defs>
        <mask id="bt-monogram-mask">
          <g fill="#fff" stroke="#000" strokeWidth="1.6" strokeLinejoin="round">
            {facets.map(([key, points]) => (
              <polygon key={key} points={points} />
            ))}
          </g>
        </mask>
        <symbol id={SPRITE.monogram} viewBox="0 0 48 48">
          <g stroke="#0A0A0C" strokeWidth="0.9" strokeLinejoin="round">
            {facets.map(([key, points]) => (
              <polygon key={key} points={points} fill={MONOGRAM_TONES[key]} />
            ))}
          </g>
        </symbol>
        <symbol id={SPRITE.monogramMono} viewBox="0 0 48 48">
          <rect width="48" height="48" fill="currentColor" mask="url(#bt-monogram-mask)" />
        </symbol>
        <symbol id={SPRITE.verifiedSeller} viewBox="0 0 20 20">
          <path d="M10 1.6 17.3 5.8v8.4L10 18.4 2.7 14.2V5.8Z" fill="none" stroke="var(--glacier)" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="m6.6 10.2 2.3 2.3 4.6-4.9" fill="none" stroke="var(--glacier)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
        <symbol id={SPRITE.baltoroVerified} viewBox="0 0 20 20">
          <path d={teeth} stroke="var(--gold)" strokeWidth="0.9" strokeLinecap="round" />
          <circle cx="10" cy="10" r="8.2" fill="none" stroke="var(--gold)" strokeWidth="0.9" />
          <svg x="4.6" y="4.4" width="10.8" height="10.8" viewBox="0 0 48 48">
            <polygon points="4,30 13,22 17,20 23,6 29,14 33,17 44,30 24,44" fill="var(--gold)" />
            <path d="M4 30h40M23 6l-7 24m7-24 7 24" stroke="var(--obsidian)" strokeWidth="2.2" />
          </svg>
        </symbol>
        <symbol id={SPRITE.check} viewBox="0 0 12 12">
          <path d="m2.5 6.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </symbol>
      </defs>
    </svg>
  )
}

/** One shape from the sprite, at the shape's own proportions. Decorative unless given a label. */
export function SpriteIcon({
  id,
  viewBox,
  className,
  label,
}: {
  id: string
  viewBox: string
  className?: string
  label?: string
}) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {label ? <title>{label}</title> : null}
      <use href={`#${id}`} />
    </svg>
  )
}
