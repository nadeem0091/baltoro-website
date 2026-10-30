'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'

import { Turnstile } from '@/components/ui/Form'

import { subscribe, type SubscribeState } from '@/app/(frontend)/actions/newsletter'
import { GemArt } from '@/components/stone/GemArt'
import { formatMoney } from '@/domain/money'
import { colorHref, stoneHref } from '@/lib/links'
import type { StoneCardView } from '@/lib/views/stone'
import { cn } from '@/utilities/ui'

/**
 * Color spectrum explorer (spec 4.5 #5): a band of gem colors; hover, focus
 * or tap a hue to reveal stones of that color.
 */
export function SpectrumExplorer({
  hues,
  stones,
}: {
  hues: { value: string; label: string; hex: string }[]
  stones: Record<string, StoneCardView[]>
}) {
  const first = hues.find((h) => stones[h.value]?.length)?.value ?? hues[0].value
  const [active, setActive] = useState(first)
  const current = hues.find((h) => h.value === active)!
  const list = stones[active] ?? []

  return (
    <div className="grid gap-10">
      <div role="tablist" aria-label="Gem colors" className="flex h-28 sm:h-36">
        {hues.map((h) => {
          const on = h.value === active
          return (
            <button
              key={h.value}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="spectrum-panel"
              onMouseEnter={() => setActive(h.value)}
              onFocus={() => setActive(h.value)}
              onClick={() => setActive(h.value)}
              className={cn(
                'relative flex-1 overflow-hidden transition-[flex-grow] duration-700 ease-gem focus-visible:z-10',
                on && 'flex-[2.4]',
              )}
              style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${h.hex} 70%, #f3eee5) 0%, ${h.hex} 55%, color-mix(in oklab, ${h.hex} 70%, #0a0a0c) 100%)` }}
            >
              <span
                className={cn(
                  'label absolute start-3 bottom-3 text-[0.625rem] text-white/90 transition-opacity duration-500 [text-shadow:0_1px_6px_rgba(0,0,0,0.5)]',
                  on ? 'opacity-100' : 'opacity-0',
                )}
              >
                {h.label}
              </span>
              <span className="sr-only">{h.label}</span>
            </button>
          )
        })}
      </div>

      <div id="spectrum-panel" role="tabpanel" aria-label={`${current.label} stones`} className="min-h-[18rem]">
        {list.length ? (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-8">
            {list.map((s) => (
              <li key={s.id} className="min-w-0">
                <Link href={stoneHref(s)} className="group block">
                  <div
                    className="facet-frame aspect-square overflow-hidden [--facet:14px] [--facet-fill:var(--basalt)]"
                    style={{ ['--glow' as string]: s.art.color }}
                  >
                    <div className="spotlight absolute inset-px" />
                    {s.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={s.image.url.replace('/upload/', '/upload/f_auto,q_auto,c_fill,w_500,h_500/')}
                        alt={s.image.alt}
                        className="relative h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <GemArt form={s.form} shape={s.art.shape} color={s.art.color} seed={s.sku} label={s.title} className="relative h-full w-full transition-transform duration-700 ease-gem group-hover:scale-105" />
                    )}
                  </div>
                  <p className="mt-3 font-display text-[1.2rem] leading-tight text-ivory group-hover:text-gold">{s.title}</p>
                  <p className="data mt-1 text-[0.8125rem] text-mist">
                    {s.price ? formatMoney(s.price.minor, s.price.currency) : 'Price on request'}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-mist">No {current.label.toLowerCase()} stones at the moment.</p>
        )}
        <Link
          href={colorHref(active)}
          className="mt-8 inline-block text-[0.875rem] text-glacier underline-offset-4 hover:underline"
        >
          All {current.label.toLowerCase()} stones
        </Link>
      </div>
    </div>
  )
}

export function NewsletterForm() {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { status: 'idle', message: '' })
  // The security check loads only once someone starts typing, so the home page stays light
  const [engaged, setEngaged] = useState(false)
  if (state.status === 'ok') {
    return (
      <p role="status" className="font-display text-[1.5rem] text-ivory">
        {state.message}
      </p>
    )
  }
  return (
    <form action={action} className="grid gap-3" noValidate>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email"
          aria-invalid={state.status === 'error' || undefined}
          aria-describedby={state.status === 'error' ? 'newsletter-error' : undefined}
          onFocus={() => setEngaged(true)}
          className="h-14 min-w-0 flex-1 border border-graphite bg-obsidian px-4 text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none"
        />
        {/* Trap for bots: hidden from people and screen readers */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button
          type="submit"
          disabled={pending}
          className="facet-frame h-14 px-7 text-[0.8125rem] font-medium tracking-[0.16em] text-obsidian uppercase [--facet-border:var(--gold)] [--facet-fill:var(--gold)] [--facet:10px] hover:[--facet-fill:#d7b574] focus-visible:[--facet-border:var(--glacier)] focus-visible:[--facet-bw:2px] disabled:opacity-60"
        >
          {pending ? 'Signing up…' : 'Sign up'}
        </button>
      </div>
      {engaged ? <Turnstile /> : null}
      {state.status === 'error' ? (
        <p id="newsletter-error" className="text-[0.875rem] text-error">
          {state.message}
        </p>
      ) : (
        <p className="text-[0.8125rem] text-mist-dim">One email when new stones arrive. Unsubscribe any time.</p>
      )}
    </form>
  )
}
