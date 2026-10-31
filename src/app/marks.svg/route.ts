import { MARKS_FILE_IDS } from '@/components/brand/marks-file'
import { NASTALIQ, WORDMARK } from '@/components/brand/type-paths'

/**
 * The large brand outlines (wordmark, Urdu signature) as one cached file. Pages draw them
 * with <use href="/marks.svg?v=…#id">, so the long paths are not repeated in every page's
 * HTML and data (Update 02+03 A1). The address carries a version, so it can be cached for a year.
 */
export const dynamic = 'force-static'

export function GET() {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg">' +
    `<symbol id="${MARKS_FILE_IDS.wordmark}" viewBox="0 0 ${WORDMARK.width} ${WORDMARK.height}"><path fill="currentColor" d="${WORDMARK.d}"/></symbol>` +
    `<symbol id="${MARKS_FILE_IDS.urdu}" viewBox="0 0 ${NASTALIQ.width} ${NASTALIQ.height}"><path fill="currentColor" d="${NASTALIQ.d}"/></symbol>` +
    '</svg>'
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Security-Policy': "default-src 'none'",
    },
  })
}
