'use client'

import { useId, useState } from 'react'

import { countryOptions } from '@/blocks/Form/Country/options'
import { Price, useSiteState } from '@/components/layout/SiteState'
import { deliveryDays, matchShipping, type ShippingRow } from '@/domain/shipping'

const countryName = (code: string) => countryOptions.find((c) => c.value === code)?.label ?? code

/**
 * "Insured shipping to Germany: $45 · Arrives in 3–5 business days" (Update 02+03 E1).
 * The country comes from the visitor's connection and can be changed; the choice is
 * remembered. Hidden until the owner fills the shipping table in Marketplace Settings.
 */
export function ShippingEstimate({ rows, valueUsd, className }: { rows: ShippingRow[]; valueUsd: number | null; className?: string }) {
  const state = useSiteState()
  const id = useId()
  const [editing, setEditing] = useState(false)
  if (!rows.length || valueUsd === null) return null

  const country = state?.shipCountry ?? null
  const row = country ? matchShipping(rows, country, valueUsd) : null
  const days = deliveryDays(row)

  const picker = (
    <span className="inline-flex items-center gap-2">
      <label htmlFor={id} className="sr-only">
        Ship to
      </label>
      <select
        id={id}
        autoFocus={editing}
        value={country ?? ''}
        onChange={(e) => {
          if (e.target.value) state?.setShipCountry(e.target.value)
          setEditing(false)
        }}
        className="max-w-[14rem] border border-hairline bg-obsidian px-2 py-1 text-[0.875rem] text-ivory"
      >
        <option value="">Choose your country</option>
        {countryOptions.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
    </span>
  )

  return (
    <div className={className}>
      <p className="text-[0.9375rem] leading-relaxed text-ivory/90">
        {!country || editing ? (
          <>
            <span className="text-mist">Insured shipping to </span>
            {picker}
          </>
        ) : row ? (
          <>
            Insured shipping to {countryName(country)}:{' '}
            {row.feeUsd === 0 ? 'free' : <Price minor={Math.round(row.feeUsd * 100)} currency="USD" className="data" />}
            {days ? <span className="text-mist"> · Arrives in {days} business days</span> : null}
          </>
        ) : (
          <>Shipping to {countryName(country)} is quoted by BALTORO before you pay.</>
        )}
        {country && !editing ? (
          <button type="button" onClick={() => setEditing(true)} className="ms-2 text-[0.8125rem] text-glacier underline-offset-4 hover:underline">
            Change
          </button>
        ) : null}
      </p>
      <p className="mt-1 text-[0.8125rem] text-mist">Import duties and taxes may apply in your country.</p>
    </div>
  )
}
