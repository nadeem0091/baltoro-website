'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { Icon } from '@/components/ui/Icon'
import { DISPLAY_CURRENCIES } from '@/domain/money'
import { cn } from '@/utilities/ui'

import { useSiteState } from './SiteState'

const NAMES: Record<string, string> = {
  USD: 'US dollar',
  EUR: 'Euro',
  GBP: 'British pound',
  AED: 'UAE dirham',
  HKD: 'Hong Kong dollar',
  CNY: 'Chinese yuan',
  THB: 'Thai baht',
  INR: 'Indian rupee',
  PKR: 'Pakistani rupee',
}

/** Display currency (spec 8). Prices stay in the listing currency; others are shown as approximate. */
export function CurrencyMenu({ fallback, className }: { fallback: string; className?: string }) {
  const state = useSiteState()
  const [open, setOpen] = useState(false)
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const current = state?.currency ?? fallback

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('click', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('click', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div ref={wrap} className={cn('relative', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-11 items-center gap-2 px-2 text-ivory/85 transition-colors hover:text-gold"
      >
        <Icon name="globe" size={18} />
        <span className="data text-[0.75rem] tracking-[0.12em]">{current}</span>
        <span className="sr-only">Change currency</span>
      </button>
      <div id={id} hidden={!open} className="absolute start-0 top-full z-50 mt-2 w-64 border border-hairline bg-basalt p-2 shadow-2xl">
        <ul role="listbox" aria-label="Currency">
          {DISPLAY_CURRENCIES.filter((c) => !state || state.rates[c]).map((c) => (
            <li key={c}>
              <button
                type="button"
                role="option"
                aria-selected={c === current}
                onClick={() => {
                  state?.setCurrency(c)
                  setOpen(false)
                }}
                className={cn(
                  'flex w-full items-center justify-between px-3 py-2.5 text-start text-[0.875rem] hover:bg-graphite',
                  c === current ? 'text-gold' : 'text-ivory',
                )}
              >
                <span>{NAMES[c]}</span>
                <span className="data text-[0.75rem]">{c}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="border-t border-hairline px-3 pt-2 pb-1 text-[0.75rem] text-mist">
          Converted prices are approximate. You pay in the stone’s own currency.
        </p>
      </div>
    </div>
  )
}
