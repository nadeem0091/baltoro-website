import Link from 'next/link'

import { originHref } from '@/lib/links'
import { cn } from '@/utilities/ui'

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
        <div aria-hidden className="absolute inset-0 bg-[url('/brand/contours-gold.svg')] bg-cover bg-center opacity-80" />
        <svg aria-hidden viewBox="0 0 100 70" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <g fill="none" stroke="var(--glacier)" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
            {/* Indus, from the east through the Skardu basin and away west */}
            <path d="M100 58 C88 60 76 63 66 62 C60 61 55 63 49 62 C42 60 37 58 31 62 C24 66 16 64 8 70" strokeOpacity="0.45" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
            {/* Shigar, from the Braldu down to the Indus */}
            <path d="M70 39 C66 43 62 46 60 50 C58 54 58 58 57 62" strokeOpacity="0.35" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            {/* Hunza, south to the Gilgit and on to the Indus */}
            <path d="M27 2 C29 10 30 18 32 26 C33 31 32 38 28 45 C25 50 26 56 31 62" strokeOpacity="0.35" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d="M6 44 C12 46 20 46 28 45" strokeOpacity="0.25" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
          </g>
          {/* Baltoro Glacier towards Concordia and K2 */}
          <path d="M70 39 C74 37 77 35 80 33" fill="none" stroke="#F3EEE5" strokeOpacity="0.35" strokeWidth="2.2" strokeDasharray="0.6 0.9" vectorEffect="non-scaling-stroke" />
          <path d="M82 27.5 L84.4 31.5 L79.6 31.5 Z" fill="#F3EEE5" fillOpacity="0.85" />
        </svg>
        <p className="label absolute text-[0.625rem] text-ivory/80" style={{ left: '85.5%', top: '40%' }}>
          K2 <span className="data tracking-normal normal-case">8,611 m</span>
        </p>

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
