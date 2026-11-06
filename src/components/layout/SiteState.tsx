'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

import { formatMoney } from '@/domain/money'
import { cn } from '@/utilities/ui'

type Me = { signedIn: boolean; name: string | null; currency: string | null; cartCount: number; unread: number; wishlist: number[]; country: string | null }
type State = {
  me: Me | null
  currency: string
  setCurrency: (c: string) => void
  rates: Record<string, number>
  /** Where the visitor ships to: their choice, else their connection's country (E1) */
  shipCountry: string | null
  setShipCountry: (c: string) => void
}

const SiteStateContext = createContext<State | null>(null)
export const useSiteState = () => useContext(SiteStateContext)

const KEY = 'baltoro:currency'
const SHIP_KEY = 'baltoro:ship-country'

/**
 * Per-visitor state, loaded after the page (so every public page stays
 * cached for everyone): who is signed in, bag count, display currency.
 */
export function SiteStateProvider({ rates, defaultCurrency, children }: { rates: Record<string, number>; defaultCurrency: string; children: ReactNode }) {
  const pathname = usePathname()
  const [me, setMe] = useState<Me | null>(null)
  const [currency, setCurrencyState] = useState(defaultCurrency)
  const [shipCountry, setShipCountryState] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    fetch('/next/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Me | null) => {
        if (!alive || !data) return
        setMe(data)
        let saved: string | null = null
        try {
          saved = window.localStorage.getItem(KEY)
        } catch {}
        const pick = saved || data.currency
        if (pick && rates[pick]) setCurrencyState(pick)
        let ship: string | null = null
        try {
          ship = window.localStorage.getItem(SHIP_KEY)
        } catch {}
        setShipCountryState(ship || data.country)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [pathname, rates])

  const setCurrency = (c: string) => {
    setCurrencyState(c)
    try {
      window.localStorage.setItem(KEY, c)
    } catch {}
  }

  const setShipCountry = (c: string) => {
    setShipCountryState(c)
    try {
      window.localStorage.setItem(SHIP_KEY, c)
    } catch {}
  }

  return <SiteStateContext.Provider value={{ me, currency, setCurrency, rates, shipCountry, setShipCountry }}>{children}</SiteStateContext.Provider>
}

/**
 * A price in the listing's currency, with an approximate conversion when the
 * visitor chose another display currency (spec 8: "approximate").
 */
export function Price({ minor, currency, className, unit }: { minor: number; currency: string; className?: string; unit?: string }) {
  const state = useSiteState()
  const exact = formatMoney(minor, currency)
  const target = state?.currency
  const from = state?.rates[currency]
  const to = target ? state?.rates[target] : undefined
  if (!target || target === currency || !from || !to) {
    return (
      <span className={className}>
        {exact}
        {unit ? <span className="ms-1 text-mist">{unit}</span> : null}
      </span>
    )
  }
  const converted = Math.round((minor / from) * to)
  return (
    <span className={cn(className)} title={`${exact}${unit ? ` ${unit}` : ''}. Converted prices are approximate.`}>
      <span aria-hidden className="text-mist">≈ </span>
      <span className="sr-only">About </span>
      {formatMoney(converted, target, { maximumFractionDigits: 0 })}
      {unit ? <span className="ms-1 text-mist">{unit}</span> : null}
    </span>
  )
}
