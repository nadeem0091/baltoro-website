'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'

import { rememberSearch } from '@/components/layout/MobileSearch'
import { Icon } from '@/components/ui/Icon'

/** Instant search: results update as you type (the URL keeps the query, so it can be shared). */
export function SearchBox({ initial }: { initial: string }) {
  const router = useRouter()
  const [value, setValue] = useState(initial)
  const [pending, startTransition] = useTransition()
  const timer = useRef<number | undefined>(undefined)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    input.current?.focus()
    return () => window.clearTimeout(timer.current)
  }, [])

  const go = (q: string) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      startTransition(() => router.replace(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search', { scroll: false }))
    }, 280)
  }

  return (
    <form
      role="search"
      action="/search"
      onSubmit={(e) => {
        e.preventDefault()
        rememberSearch(value)
        go(value)
      }}
      className="relative border-b border-gold/50 focus-within:border-gold"
    >
      <label htmlFor="site-search" className="sr-only">
        Search stones, gems, origins and sellers
      </label>
      <Icon name="search" size={28} className="absolute start-0 top-1/2 -translate-y-1/2 text-mist" />
      <input
        ref={input}
        id="site-search"
        name="q"
        type="search"
        autoComplete="off"
        placeholder="Aquamarine, Hunza, BAL-AQ-00012…"
        value={value}
        onBlur={() => rememberSearch(value)}
        onChange={(e) => {
          setValue(e.target.value)
          go(e.target.value)
        }}
        className="h-20 w-full bg-transparent ps-12 pe-4 [&::-webkit-search-cancel-button]:appearance-none font-display text-[clamp(1.75rem,1.2rem+2vw,2.75rem)] font-light text-ivory placeholder:text-mist-dim focus:outline-none"
      />
      <span aria-live="polite" className="label absolute end-0 top-1/2 -translate-y-1/2 text-mist">
        {pending ? 'Searching' : ''}
      </span>
    </form>
  )
}
