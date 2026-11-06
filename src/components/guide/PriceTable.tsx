import { formatRange, monthYear, SIZE_LABEL, TIER_LABEL, TREATMENT_LABEL } from '@/domain/guide'
import type { GuidePriceRow } from '@/lib/guide'

import { Cite } from './Cite'

export const PRICE_NOTE = 'Indicative ranges for education, not an appraisal or an offer. Prices vary with quality and the market.'

const CONFIDENCE_LABEL = { high: 'High', medium: 'Medium', low: 'Low' } as const

/**
 * The price guide table (F2): by type and origin, quality tier and size, with the market,
 * as-of date and confidence of every range. On phones each row becomes a small block.
 * No hooks, so it renders on the server (Public) and in the trade-member island alike.
 */
export function PriceTable({ rows, numbers }: { rows: GuidePriceRow[]; numbers: Map<string, number> }) {
  if (!rows.length) return <p className="mt-6 text-[var(--ink-soft)]">No price ranges are well documented yet.</p>
  const cell = 'block py-1 md:table-cell md:px-3 md:py-3 md:align-top'
  const labelled = `${cell} before:me-2 before:text-[var(--ink-soft)] before:content-[attr(data-label)] md:before:content-none`
  return (
    <div className="mt-8">
      <table className="w-full border-collapse text-[0.9375rem]">
        <caption className="sr-only">Indicative price ranges</caption>
        <thead className="sr-only md:not-sr-only">
          <tr className="border-b border-[var(--ink)]/25 text-start text-[0.8125rem] text-[var(--ink-soft)]">
            <th scope="col" className="px-3 pb-3 text-start font-normal">Type and origin</th>
            <th scope="col" className="px-3 pb-3 text-start font-normal">Quality</th>
            <th scope="col" className="px-3 pb-3 text-start font-normal">Size</th>
            <th scope="col" className="px-3 pb-3 text-start font-normal">Treatment</th>
            <th scope="col" className="px-3 pb-3 text-end font-normal">Range</th>
            <th scope="col" className="px-3 pb-3 text-start font-normal">Basis</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="block border-b border-[var(--ink)]/12 py-4 md:table-row md:py-0">
              <th scope="row" className={`${cell} text-start font-normal`}>
                <span className="font-display text-[1.25rem] leading-tight text-[var(--ink)]">{r.type ?? 'All'}</span>
                <span className="block text-[0.875rem] text-[var(--ink-soft)]">{r.origin ?? 'Any origin'}</span>
              </th>
              <td data-label="Quality" className={labelled}>{TIER_LABEL[r.tier]}</td>
              <td data-label="Size" className={`${labelled} data`}>{SIZE_LABEL[r.sizeBand]}</td>
              <td data-label="Treatment" className={labelled}>{TREATMENT_LABEL[r.treatment]}</td>
              <td data-label="Range" className={`${labelled} data whitespace-nowrap text-[1rem] text-[var(--ink)] md:text-end`}>
                {formatRange(r.low, r.high, r.currency, r.unit)}
                <Cite cite={r.cite} numbers={numbers} />
              </td>
              <td className={`${cell} text-[0.8125rem] text-[var(--ink-soft)]`}>
                {r.market === 'wholesale' ? 'Wholesale' : 'Retail'}, {monthYear(r.asOf)}
                <span className="block">Confidence: {CONFIDENCE_LABEL[r.confidence]}</span>
                {r.note ? <span className="block">{r.note}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 max-w-[60ch] text-[0.875rem] text-[var(--ink-soft)]">{PRICE_NOTE}</p>
    </div>
  )
}
