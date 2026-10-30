import { NASTALIQ, WORDMARK } from './type-paths'

type Props = {
  className?: string
  /** Accessible name; comes from Site Settings so the brand can change without code. */
  label?: string
}

/** "BALTORO" as outlines: no web-font dependency, identical everywhere. */
export function Wordmark({ className, label = 'BALTORO' }: Props) {
  return (
    <svg
      viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`}
      className={className}
      role="img"
      aria-label={label}
      fill="currentColor"
    >
      <path d={WORDMARK.d} />
    </svg>
  )
}

/** بلتورو in Nastaliq, as outlines. A quiet secondary signature: footer, Our Story, loading. */
export function UrduSignature({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${NASTALIQ.width} ${NASTALIQ.height}`}
      className={className}
      role="img"
      aria-label="بلتورو"
      lang="ur"
      fill="currentColor"
    >
      <path d={NASTALIQ.d} />
    </svg>
  )
}
