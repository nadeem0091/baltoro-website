'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import type { GuidePriceRow } from '@/lib/guide'

import { PriceTable } from './PriceTable'

type State = { kind: 'loading' } | { kind: 'denied' } | { kind: 'error' } | { kind: 'ok'; rows: GuidePriceRow[] }

/**
 * "Trade members only" price guide: the page stays cached for everyone, and the rows are
 * fetched per visitor from an uncached route that checks the trade role on the server.
 */
export function TradePrices({ slug, sources }: { slug: string; sources: [string, number][] }) {
  const [state, setState] = useState<State>({ kind: 'loading' })
  useEffect(() => {
    let alive = true
    fetch(`/next/guide-prices?slug=${encodeURIComponent(slug)}`, { credentials: 'same-origin', cache: 'no-store' })
      .then(async (r) => {
        if (!alive) return
        if (r.status === 401 || r.status === 403) return setState({ kind: 'denied' })
        if (!r.ok) return setState({ kind: 'error' })
        const body = (await r.json()) as { rows: GuidePriceRow[] }
        setState({ kind: 'ok', rows: body.rows })
      })
      .catch(() => alive && setState({ kind: 'error' }))
    return () => {
      alive = false
    }
  }, [slug])

  if (state.kind === 'ok') return <PriceTable rows={state.rows} numbers={new Map(sources)} />
  return (
    <div className="mt-8 border-s-2 border-[var(--gold-deep)] ps-5" aria-live="polite">
      {state.kind === 'loading' ? <p className="text-[var(--ink-soft)]">Checking your trade account…</p> : null}
      {state.kind === 'denied' ? (
        <p className="max-w-[56ch] text-[var(--ink)]">
          The price table is open to trade members.{' '}
          <Link href="/account/sign-in" className="text-[var(--gold-deep)] underline underline-offset-4">
            Sign in
          </Link>{' '}
          or{' '}
          <Link href="/trade/apply" className="text-[var(--gold-deep)] underline underline-offset-4">
            apply for a trade account
          </Link>
          .
        </p>
      ) : null}
      {state.kind === 'error' ? <p className="text-[var(--ink-soft)]">The price table could not load. Refresh the page to try again.</p> : null}
    </div>
  )
}
