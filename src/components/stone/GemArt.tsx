/* eslint-disable @next/next/no-img-element -- a small cached SVG file; the image optimizer adds nothing */
import { cn } from '@/utilities/ui'

import { gemArtPath } from './gem-art-svg'
import type { GemArtForm, GemArtShape } from './gem-art'

type Props = {
  form: GemArtForm
  shape?: GemArtShape | null
  color: string
  seed?: string
  className?: string
  /** Describes the stone for screen readers, e.g. "Oval aquamarine, illustration" */
  label: string
  /** Above the fold: load right away instead of when scrolled near */
  priority?: boolean
}

/**
 * Elegant faceted placeholder, tinted in the gem's color. Never a broken image.
 * Served as a cached SVG file (/art/...), so the page carries only this tag.
 */
export function GemArt({ form, shape, color, seed, className, label, priority }: Props) {
  return (
    <img
      src={gemArtPath({ form, shape, color, seed })}
      alt={label}
      width={400}
      height={500}
      loading={priority ? 'eager' : 'lazy'}
      // Above the fold it is often the largest paint: ask for it first
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={cn('object-contain', className)}
    />
  )
}
