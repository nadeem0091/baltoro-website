import type { ReactNode } from 'react'

import { cn } from '@/utilities/ui'

type Tone = 'quiet' | 'gold' | 'glacier' | 'solid'

const tones: Record<Tone, string> = {
  quiet: 'text-mist [--facet-border:var(--graphite)] [--facet-fill:var(--obsidian)]',
  gold: 'text-gold [--facet-border:color-mix(in_oklab,var(--gold)_45%,transparent)] [--facet-fill:var(--obsidian)]',
  glacier:
    'text-glacier [--facet-border:color-mix(in_oklab,var(--glacier)_40%,transparent)] [--facet-fill:var(--obsidian)]',
  solid: 'text-obsidian [--facet-border:var(--ivory)] [--facet-fill:var(--ivory)]',
}

/** Small faceted label: treatment, nature, status. */
export function Tag({ tone = 'quiet', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'facet-frame inline-flex h-6 items-center px-2.5 text-[0.6875rem] font-medium tracking-[0.12em] uppercase [--facet:6px]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
