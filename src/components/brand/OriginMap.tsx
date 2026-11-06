import Link from 'next/link'

import { originHref } from '@/lib/links'
import { cn } from '@/utilities/ui'

import { GbTerrain } from './GbTerrain'

export type OriginMarker = { name: string; slug: string; x: number; y: number; count: number }

/**
 * Stylized terrain of Gilgit-Baltistan (spec 4.5 #8): contour terrain,
 * schematic rivers and glaciers, K2, and a glowing marker per gem locality.
 * Not to scale, and deliberately without political border lines.
 * Markers are real links in a list, positioned over the drawing.
 */
export function OriginMap({ markers, className }: { markers: OriginMarker[]; className?: string }) {
  return (
    <figure className={cn('relative', className)}>
      <div className="relative aspect-[16/11] overflow-hidden border border-hairline bg-[radial-gradient(ellipse_at_60%_40%,#15161b,#0a0a0c_70%)]">
        <GbTerrain />

        <ul>
          {markers.map((m) => (
            <li key={m.slug} className="absolute" style={{ left: `${m.x}%`, top: `${m.y}%` }}>
              <Link
                href={originHref(m.slug)}
                className="group/marker flex -translate-x-[7px] -translate-y-[7px] items-center gap-2.5 focus-visible:outline-offset-4"
              >
                <span className="relative block size-3.5">
                  <span className="absolute inset-0 rotate-45 bg-gold shadow-[0_0_18px_6px_rgba(198,161,91,0.45)] transition-transform duration-500 ease-gem group-hover/marker:scale-125" />
                  {m.count ? (
                    <span className="absolute -inset-2 rotate-45 border border-gold/40 motion-safe:animate-ping [animation-duration:3s]" />
                  ) : null}
                </span>
                <span className="bg-obsidian/70 px-1.5 py-0.5 text-[0.8125rem] whitespace-nowrap text-ivory backdrop-blur-sm group-hover/marker:text-gold">
                  {m.name}
                  {m.count ? <span className="data ms-1.5 text-[0.75rem] text-mist">{m.count}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-[0.75rem] text-mist-dim">
        Gem localities of Gilgit-Baltistan. A stylized drawing, not to scale.
      </figcaption>
    </figure>
  )
}
