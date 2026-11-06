import Link from 'next/link'
import type { Metadata } from 'next'
import { Fragment } from 'react'

import { OriginMap } from '@/components/brand/OriginMap'
import { UrduSignature } from '@/components/brand/Wordmark'
import { GemArt } from '@/components/stone/GemArt'
import type { GemArtShape } from '@/components/stone/gem-art'
import type { StoneForm } from '@/components/stone/gem-art-options'
import { AltitudeGauge } from '@/components/story/AltitudeGauge'
import { ButtonLink } from '@/components/ui/Button'
import { getOriginMarkers } from '@/lib/home'
import { getCachedGlobal } from '@/utilities/getGlobals'

export const metadata: Metadata = {
  title: 'Our Story',
  description: 'BALTORO: fine and wholesale gemstones from Gilgit-Baltistan, where the Karakoram, Himalaya and Hindu Kush meet.',
  alternates: { canonical: '/our-story' },
}
export const revalidate = 600

/** One drawing per chapter, in the order of the climb. */
const SCENES: { form: StoneForm; shape?: GemArtShape; color: string; label: string }[] = [
  { form: 'rough', color: '#9FD8DF', label: 'An uncut crystal' },
  { form: 'specimen', color: '#7FCFD6', label: 'Aquamarine crystals on matrix' },
  { form: 'cabochon', color: '#9B1B30', label: 'A ruby cabochon' },
  { form: 'parcel', color: '#D9548A', label: 'A parcel of cut tourmalines' },
  { form: 'faceted', shape: 'oval', color: '#7FCFD6', label: 'A cut aquamarine' },
]

/** Shows owner placeholders like "[OWNER: …]" clearly, so they are never mistaken for finished copy. */
function WithPlaceholders({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[OWNER:[^\]]*\])/g).map((part, i) =>
        part.startsWith('[OWNER') ? (
          <span key={i} className="mt-3 block border border-dashed border-current px-3 py-2 text-[0.9375rem] italic opacity-80">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

export default async function OurStoryPage() {
  const [story, markers] = await Promise.all([getCachedGlobal('our-story', 0)(), getOriginMarkers()])
  const chapters = story.chapters ?? []

  return (
    <>
      <header className="relative overflow-hidden border-b border-hairline">
        <div aria-hidden className="contours absolute inset-0 opacity-90" />
        <div className="container-x relative grid gap-10 py-24 lg:grid-cols-12 lg:py-36">
          <div className="lg:col-span-8 lg:col-start-2">
            <UrduSignature className="h-12 w-auto text-gold" />
            <h1 className="mt-8 text-hero font-light text-ivory">Our Story</h1>
            {story.intro ? (
              <p className="mt-8 max-w-[46ch] text-lede text-mist">
                <WithPlaceholders text={story.intro} />
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <AltitudeGauge chapters={chapters.map((c) => c.title)} containerId="story-chapters" />

      <div id="story-chapters" className="container-x">
        {chapters.map((c, i) => {
          const scene = SCENES[i % SCENES.length]
          return (
            <section
              key={c.id ?? i}
              data-chapter
              aria-labelledby={`chapter-${i}`}
              className="grid gap-10 border-b border-hairline py-24 lg:min-h-[90vh] lg:grid-cols-12 lg:gap-14 lg:py-32"
            >
              <div className="lg:col-span-5 lg:col-start-2 lg:self-center">
                <p className="data text-[0.8125rem] text-gold">
                  {String(i + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}
                </p>
                <h2 id={`chapter-${i}`} data-reveal className="mt-5 text-d1 text-ivory">
                  {c.title}
                </h2>
                <p className="mt-8 max-w-[44ch] text-lede text-mist">
                  <WithPlaceholders text={c.body} />
                </p>
              </div>
              <div className="lg:col-span-5 lg:col-start-8">
                {/* The scene stays in view while the chapter scrolls (a pinned scene, without scroll hijacking) */}
                <div className="lg:sticky lg:top-[calc(var(--bar-h)+var(--nav-h)+4rem)]">
                  <div
                    data-scene
                    className="facet-frame mx-auto aspect-[4/5] max-w-[440px] overflow-hidden [--facet:24px] [--facet-fill:var(--basalt)]"
                    style={{ ['--glow' as string]: scene.color }}
                  >
                    <div className="spotlight absolute inset-px" />
                    <GemArt form={scene.form} shape={scene.shape} color={scene.color} seed={`story-${i}`} label={scene.label} className="relative h-full w-full" />
                  </div>
                </div>
              </div>
            </section>
          )
        })}
      </div>

      <section className="container-x py-24 lg:py-32" aria-labelledby="localities">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 lg:col-start-2">
            <h2 id="localities" className="text-d2 text-ivory">
              Where the stones come from
            </h2>
            <p className="mt-6 max-w-[38ch] text-mist">Each marker leads to the stones from that locality.</p>
          </div>
          <div className="lg:col-span-6">
            <OriginMap markers={markers} />
            <Link href="/origins" className="mt-4 inline-block text-[0.875rem] text-glacier underline-offset-4 hover:underline">
              See every origin on the world map
            </Link>
          </div>
        </div>
      </section>

      <section className="surface-ivory" aria-labelledby="sourcing">
        <div className="container-x grid gap-10 py-24 lg:grid-cols-12 lg:py-32">
          <div className="lg:col-span-4 lg:col-start-2">
            <h2 id="sourcing" className="text-d2 text-ink">
              Responsible sourcing
            </h2>
          </div>
          <div className="text-lede text-ink-soft lg:col-span-6">
            {story.sourcing ? <WithPlaceholders text={story.sourcing} /> : null}
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/collection" variant="ink">
                Explore the Collection
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
