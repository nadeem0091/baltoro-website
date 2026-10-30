import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/utilities/ui'

type Variant = 'primary' | 'secondary' | 'ghost' | 'ink'
type Size = 'md' | 'lg'

const base =
  'facet-frame inline-flex items-center justify-center gap-3 font-sans font-medium tracking-[0.16em] uppercase whitespace-nowrap select-none transition-[color,transform] duration-500 ease-gem focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none'

const sizes: Record<Size, string> = {
  md: 'h-12 px-6 text-[0.75rem] [--facet:9px]',
  lg: 'h-14 px-8 text-[0.8125rem] [--facet:11px]',
}

// The border and fill are drawn by .facet-frame from these variables, so the
// chamfered corner keeps its edge and focus stays visible inside the shape.
const variants: Record<Variant, string> = {
  primary:
    'text-obsidian [--facet-border:var(--gold)] [--facet-fill:var(--gold)] hover:[--facet-fill:#d7b574] focus-visible:[--facet-border:var(--glacier)] focus-visible:[--facet-bw:2px]',
  secondary:
    'text-ivory [--facet-border:color-mix(in_oklab,var(--ivory)_45%,transparent)] [--facet-fill:var(--obsidian)] hover:[--facet-fill:var(--graphite)] focus-visible:[--facet-border:var(--glacier)] focus-visible:[--facet-bw:2px]',
  ghost:
    'text-ivory [--facet-border:transparent] [--facet-fill:transparent] hover:text-gold focus-visible:[--facet-border:var(--glacier)] focus-visible:[--facet-bw:2px]',
  ink: 'text-ivory [--facet-border:var(--ink)] [--facet-fill:var(--ink)] hover:[--facet-fill:#2b2a2f] focus-visible:[--facet-border:var(--gold-deep)] focus-visible:[--facet-bw:2px]',
}

type CommonProps = { variant?: Variant; size?: Size; className?: string; children: ReactNode }

export function buttonClasses({ variant = 'primary', size = 'md', className }: Omit<CommonProps, 'children'>) {
  return cn(base, sizes[size], variants[variant], className)
}

export function Button({
  variant,
  size,
  className,
  children,
  ...rest
}: CommonProps & ComponentProps<'button'>) {
  return (
    <button className={buttonClasses({ variant, size, className })} {...rest}>
      {children}
    </button>
  )
}

export function ButtonLink({
  variant,
  size,
  className,
  children,
  ...rest
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClasses({ variant, size, className })} {...rest}>
      {children}
    </Link>
  )
}
