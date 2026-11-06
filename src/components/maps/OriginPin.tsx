import { GbTerrain } from '@/components/brand/GbTerrain'
import { GB_BOUNDS, gbPosition, project } from '@/domain/geo'
import { cn } from '@/utilities/ui'

import frame from './world-frame.json'

const a = project(frame, GB_BOUNDS.west, GB_BOUNDS.north)
const b = project(frame, GB_BOUNDS.east, GB_BOUNDS.south)
const GB_BOX = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) }

/**
 * A small still map with one gold marker (stone pages, origin pages). A crop of the same
 * world drawing as /origins; no script. The place is shown at area level only. Inside
 * Gilgit-Baltistan it zooms in close and shows the hand-drawn terrain of the home page.
 */
export function OriginPin({
  lat,
  lng,
  label,
  span: wanted = 140,
  className,
}: {
  lat: number
  lng: number
  label: string
  /** Width of the crop in map units (1000 = whole world) */
  span?: number
  className?: string
}) {
  const inGb = gbPosition(lng, lat) !== null
  const span = inGb ? 15 : wanted
  const p = project(frame, lng, lat)
  const h = span * 0.75
  const x = inGb ? GB_BOX.x + GB_BOX.w / 2 - span / 2 : Math.min(Math.max(p.x - span / 2, 0), frame.width - span)
  const y = inGb ? GB_BOX.y + GB_BOX.h / 2 - h / 2 : Math.min(Math.max(p.y - h / 2, 0), frame.height - h)
  const pct = (vx: number, vy: number) => ({ left: `${((vx - x) / span) * 100}%`, top: `${((vy - y) / h) * 100}%` })
  return (
    <figure className={cn('relative aspect-[4/3] overflow-hidden', className)}>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#15161b,#0a0a0c_75%)]" />
      <svg role="img" aria-label={`Map: ${label}, approximate area`} viewBox={`${x} ${y} ${span} ${h}`} className="absolute inset-0 h-full w-full">
        <use href="/maps/world.svg#world" />
      </svg>
      {inGb ? (
        <div
          aria-hidden
          className="absolute"
          style={{
            ...pct(GB_BOX.x, GB_BOX.y),
            width: `${(GB_BOX.w / span) * 100}%`,
            height: `${(GB_BOX.h / h) * 100}%`,
            maskImage: 'radial-gradient(ellipse at center, #000 55%, transparent 80%)',
          }}
        >
          <GbTerrain />
        </div>
      ) : null}
      <span aria-hidden className="absolute size-3 -translate-x-1/2 -translate-y-1/2" style={pct(p.x, p.y)}>
        <span className="absolute inset-0 rotate-45 bg-gold shadow-[0_0_24px_8px_rgba(198,161,91,0.4)]" />
        <span className="absolute -inset-3 rotate-45 border border-gold/30" />
      </span>
    </figure>
  )
}
