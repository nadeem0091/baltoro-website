'use client'

import { useId } from 'react'

import { countryOptions } from '@/blocks/Form/Country/options'
import { useSiteState } from '@/components/layout/SiteState'
import { formatMoney } from '@/domain/money'
import { matchShipping, type ShippingRow } from '@/domain/shipping'

export type BagGroup = { currency: string; subtotal: number; baltoroShips: boolean }

/**
 * Stones + insured shipping = total, before sign-in (Update 02+03 E2). One shipment per
 * seller, priced from the owner's table for the visitor's country, as checkout does on the
 * server (which stays the source of truth: these figures are an estimate).
 */
export function BagTotals({ groups, rows }: { groups: BagGroup[]; rows: ShippingRow[] }) {
  const state = useSiteState()
  const id = useId()
  const country = state?.shipCountry ?? ''
  const rates = state?.rates ?? {}

  const byCurrency = new Map<string, { stones: number; shipping: number; quote: boolean; seller: boolean }>()
  for (const g of groups) {
    const t = byCurrency.get(g.currency) ?? { stones: 0, shipping: 0, quote: false, seller: false }
    t.stones += g.subtotal
    if (!g.baltoroShips) t.seller = true
    else if (!rows.length || !country) t.quote = true
    else {
      const rate = g.currency === 'USD' ? 1 : rates[g.currency]
      const row = rate ? matchShipping(rows, country, g.subtotal / 100 / rate) : null
      if (!row) t.quote = true
      else t.shipping += g.currency === 'USD' ? Math.round(row.feeUsd * 100) : Math.round(row.feeUsd * 100 * rate!)
    }
    byCurrency.set(g.currency, t)
  }
  const many = byCurrency.size > 1

  return (
    <div className="grid gap-4">
      <label htmlFor={id} className="grid gap-2 text-[0.875rem] text-mist">
        Ship to
        <select
          id={id}
          value={country}
          onChange={(e) => e.target.value && state?.setShipCountry(e.target.value)}
          className="min-h-11 border border-hairline bg-obsidian px-3 text-[0.9375rem] text-ivory"
        >
          <option value="">Choose your country</option>
          {countryOptions.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      {[...byCurrency].map(([currency, t]) => (
        <dl key={currency} className="grid gap-3">
          <div className="flex justify-between gap-4">
            <dt className="text-mist">Stones{many ? ` (${currency})` : ''}</dt>
            <dd className="data text-ivory">{formatMoney(t.stones, currency)}</dd>
          </div>
          <div className="flex justify-between gap-4 text-[0.9375rem]">
            <dt className="text-mist">Insured shipping</dt>
            <dd className={t.quote || t.seller ? 'text-end text-mist' : 'data text-ivory'}>
              {!country && !t.seller
                ? 'Choose your country'
                : t.quote
                  ? 'Quoted before you pay'
                  : t.seller && !t.shipping
                    ? 'Set by the seller'
                    : t.shipping === 0
                      ? 'Free'
                      : formatMoney(t.shipping, currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-hairline pt-3">
            <dt className="text-ivory">Total{many ? ` (${currency})` : ''}</dt>
            <dd className="data text-[1.125rem] text-ivory">
              {formatMoney(t.stones + t.shipping, currency)}
              {t.quote || t.seller ? <span className="block text-end text-[0.75rem] text-mist">plus shipping</span> : null}
            </dd>
          </div>
        </dl>
      ))}
      <p className="text-[0.8125rem] text-mist">No other fees from BALTORO. Import duties and taxes may apply in your country.</p>
    </div>
  )
}
