import { MARKS_FILE, MARKS_FILE_IDS } from './marks-file'
import { NASTALIQ, WORDMARK } from './type-paths'

type Props = {
  className?: string
  /** Accessible name; comes from Site Settings so the brand can change without code. */
  label?: string
  /** Draw it here instead of using the page's sprite (admin pages have no sprite). */
  inline?: boolean
}

/** "BALTORO" as outlines: no web-font dependency, identical everywhere. */
export function Wordmark({ className, label = 'BALTORO', inline }: Props) {
  if (!inline) {
    return (
      <svg viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`} className={className} role="img" aria-label={label}>
        <use href={`${MARKS_FILE}#${MARKS_FILE_IDS.wordmark}`} />
      </svg>
    )
  }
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
export function UrduSignature({ className, inline }: { className?: string; inline?: boolean }) {
  if (!inline) {
    return (
      <svg viewBox={`0 0 ${NASTALIQ.width} ${NASTALIQ.height}`} className={className} role="img" aria-label="بلتورو" lang="ur">
        <use href={`${MARKS_FILE}#${MARKS_FILE_IDS.urdu}`} />
      </svg>
    )
  }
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
