import { MARKS_FILE, MARKS_FILE_IDS } from './marks-file'
import { NASTALIQ, WORDMARK } from './type-paths'

type Props = {
  className?: string
  /** Accessible name; comes from Site Settings so the brand can change without code. */
  label?: string
  /** Draw it here instead of using the page's sprite (admin pages have no sprite). */
  inline?: boolean
}

/**
 * "BALTORO" as outlines: no web-font dependency, identical everywhere. When the brand name in
 * Site Settings adds words after BALTORO (e.g. "BALTORO GEMS"), they follow the outline as a
 * small gold label, so the logo itself never changes.
 */
export function Wordmark({ className, label = 'BALTORO', inline }: Props) {
  const [first, ...more] = label.trim().split(/s+/)
  const suffix = first?.toUpperCase() === 'BALTORO' ? more.join(' ') : ''
  if (!inline) {
    const mark = (
      <svg viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`} className={className} role="img" aria-label={label}>
        <use href={`${MARKS_FILE}#${MARKS_FILE_IDS.wordmark}`} />
      </svg>
    )
    if (!suffix) return mark
    return (
      <span className="inline-flex items-center gap-[0.6em] align-middle">
        {mark}
        <span aria-hidden className="text-[0.625rem] leading-none font-medium tracking-[0.3em] text-gold uppercase sm:text-[0.6875rem] lg:text-[0.75rem]">
          {suffix}
        </span>
      </span>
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
