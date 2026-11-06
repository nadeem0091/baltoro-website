import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { OriginMap } from '@/components/brand/OriginMap'
import { WorldMap } from '@/components/maps/WorldMap'
import { originHref } from '@/lib/links'
import { getGbMarkers, getOriginMap } from '@/lib/origin-map'
import type { OriginListNode } from '@/lib/origin-view'

export const metadata: Metadata = {
  title: 'Origins',
  description: 'Where our stones come from: every gem locality on one map, with the stones on sale from each.',
  alternates: { canonical: '/origins' },
}

export const revalidate = 600

function Count({ n }: { n: number }) {
  return n ? <span className="data ms-2 text-[0.75rem] text-mist">{n}</span> : null
}

function Places({ nodes }: { nodes: OriginListNode[] }) {
  return (
    <ul className="grid gap-1.5">
      {nodes.map((n) => (
        <li key={n.slug}>
          <Link href={originHref(n.slug)} className="text-[0.9375rem] text-ivory/90 hover:text-gold">
            {n.name}
          </Link>
          <Count n={n.total} />
          {n.children.length ? (
            <div className="mt-1.5 ms-4 border-s border-hairline ps-4">
              <Places nodes={n.children} />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

/**
 * The origins explorer (Update 02+03 D): the world map with every approved place, the
 * Gilgit-Baltistan drawing in detail, and the same places as a plain list.
 */
export default async function OriginsPage() {
  const [{ points, tree }, gb] = await Promise.all([getOriginMap(), getGbMarkers()])
  if (!tree.length) notFound()
  const live = points.reduce((s, p) => s + p.count, 0)

  return (
    <div className="pb-24">
      <header className="container-x grid gap-6 pt-14 pb-10 lg:grid-cols-12 lg:pt-20">
        <div className="lg:col-span-6">
          <h1 className="font-display text-[clamp(3rem,2rem+4vw,5.5rem)] leading-[0.95] font-light text-ivory">Origins</h1>
        </div>
        <div className="grid gap-4 self-end lg:col-span-6">
          <p className="max-w-[46ch] text-[1.1875rem] leading-relaxed text-mist">
            Where every stone on BALTORO comes from. When a seller anywhere lists a stone, its origin appears here.
          </p>
          <p className="data text-[0.8125rem] text-mist">
            {points.length} {points.length === 1 ? 'place' : 'places'} on the map{live ? `, ${live} stones on sale` : ''}
          </p>
        </div>
      </header>

      <section className="container-x" aria-label="World map">
        <WorldMap points={points} gbHref={gb.length ? '#gilgit-baltistan' : undefined} />
        <p className="mt-4 max-w-[72ch] text-[0.75rem] text-mist-dim">
          Places are shown at area level, never as exact mine points. Land outlines from Natural Earth. Stones with an unknown origin are not mapped.
        </p>
      </section>

      {gb.length ? (
        <section id="gilgit-baltistan" className="container-x mt-24 grid gap-12 lg:mt-32 lg:grid-cols-12" aria-labelledby="gb-title">
          <div className="lg:col-span-4">
            <h2 id="gb-title" className="text-d2 text-ivory">
              Gilgit-Baltistan in detail
            </h2>
            <p className="mt-6 max-w-[38ch] text-mist">
              Where the Karakoram, the Himalaya and the Hindu Kush meet. Each marker leads to the stones from that place.
            </p>
          </div>
          <div className="lg:col-span-8">
            <OriginMap markers={gb} />
          </div>
        </section>
      ) : null}

      <section className="container-x mt-24 border-t border-hairline pt-14 lg:mt-32" aria-labelledby="all-origins">
        <h2 id="all-origins" className="text-d3 text-ivory">
          All origins
        </h2>
        <div className="mt-10 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {tree.map((country) => (
            <div key={country.slug}>
              <p>
                <Link href={originHref(country.slug)} className="font-display text-[1.75rem] leading-none font-light text-ivory hover:text-gold">
                  {country.name}
                </Link>
                <Count n={country.total} />
              </p>
              {country.children.length ? (
                <div className="mt-5">
                  <Places nodes={country.children} />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
