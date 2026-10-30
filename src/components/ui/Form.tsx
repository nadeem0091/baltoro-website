'use client'

import { useEffect, useRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { useFormStatus } from 'react-dom'

import type { FormState } from '@/lib/forms'
import { cn } from '@/utilities/ui'

const control =
  'h-12 w-full border border-graphite bg-obsidian px-4 text-[1rem] text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none aria-[invalid=true]:border-error'

export function Field({ label, hint, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className={cn('grid gap-2 text-[0.875rem] text-mist', className)}>
      <span>
        {label}
        {props.required ? <span aria-hidden className="text-gold"> *</span> : null}
      </span>
      <input className={control} {...props} />
      {hint ? <span className="text-[0.8125rem] text-mist-dim">{hint}</span> : null}
    </label>
  )
}

export function Select({ label, children, className, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: ReactNode }) {
  return (
    <label className={cn('grid gap-2 text-[0.875rem] text-mist', className)}>
      <span>
        {label}
        {props.required ? <span aria-hidden className="text-gold"> *</span> : null}
      </span>
      <select className={cn(control, 'appearance-none')} {...props}>
        {children}
      </select>
    </label>
  )
}

export function Checkbox({ label, name, required, defaultChecked }: { label: ReactNode; name: string; required?: boolean; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem] text-mist">
      <input type="checkbox" name={name} required={required} defaultChecked={defaultChecked} className="mt-1 size-4 accent-[var(--gold)]" />
      <span>{label}</span>
    </label>
  )
}

export function Submit({ children, pendingLabel = 'Working…', variant = 'primary', className }: { children: ReactNode; pendingLabel?: string; variant?: 'primary' | 'secondary' | 'ink'; className?: string }) {
  const { pending } = useFormStatus()
  const styles = {
    primary: 'text-obsidian [--facet-border:var(--gold)] [--facet-fill:var(--gold)] hover:[--facet-fill:#d7b574]',
    secondary: 'text-ivory [--facet-border:color-mix(in_oklab,var(--ivory)_45%,transparent)] [--facet-fill:var(--obsidian)] hover:[--facet-fill:var(--graphite)]',
    ink: 'text-ivory [--facet-border:var(--ink)] [--facet-fill:var(--ink)]',
  }
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        'facet-frame inline-flex h-12 items-center justify-center px-7 text-[0.75rem] font-medium tracking-[0.16em] uppercase [--facet:9px] focus-visible:[--facet-border:var(--glacier)] focus-visible:[--facet-bw:2px] disabled:opacity-60',
        styles[variant],
        className,
      )}
    >
      {pending ? pendingLabel : children}
    </button>
  )
}

export function FormMessage({ state }: { state: FormState }) {
  if (state.status === 'idle' || !state.message) return null
  return (
    <p role={state.status === 'error' ? 'alert' : 'status'} className={cn('text-[0.9375rem]', state.status === 'error' ? 'text-error' : 'text-success')}>
      {state.message}
    </p>
  )
}

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, opts: Record<string, unknown>) => string; remove: (id: string) => void }
  }
}

const TEST_SITE_KEY = '1x00000000000000000000AA'

/** Cloudflare Turnstile (spec 13): adds "cf-turnstile-response" to the form. */
export function Turnstile() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || TEST_SITE_KEY
    let widget: string | undefined
    const render = () => {
      if (ref.current && window.turnstile && !widget) widget = window.turnstile.render(ref.current, { sitekey, theme: 'dark' })
    }
    if (window.turnstile) render()
    else {
      const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile]')
      const script = existing ?? document.createElement('script')
      if (!existing) {
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        script.dataset.turnstile = '1'
        document.head.appendChild(script)
      }
      script.addEventListener('load', render)
    }
    return () => {
      if (widget && window.turnstile) window.turnstile.remove(widget)
    }
  }, [])
  return <div ref={ref} className="min-h-[65px]" />
}
