import type { ReactNode } from 'react'

import { cn } from '@/utilities/ui'

type Tone = 'quiet' | 'gold' | 'glacier' | 'solid'

const tones: Record<Tone, string> = {
  quiet: 'tag-quiet',
  gold: 'tag-gold',
  glacier: 'tag-glacier',
  solid: 'tag-solid',
}

/** Small faceted label: treatment, nature, status. */
export function Tag({ tone = 'quiet', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'facet-frame tag',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
