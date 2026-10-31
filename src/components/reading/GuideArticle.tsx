import Link from 'next/link'

import { GemArt } from '@/components/stone/GemArt'
import type { GuideView } from '@/lib/guide'

import { Prose } from './Prose'

const TITLES: Record<GuideView['sections'][number]['key'], string> = {
  overview: 'About',
  colors: 'Colors',
  origins: 'Where it is found',
  treatments: 'Treatments',
  care: 'Care',
  buying: 'Buying tips',
}

/** One Gem Guide page on the ivory reading surface (spec 6). */
export function GuideArticle({ g, draft = false }: { g: GuideView; draft?: boolean }) {
  const facts = [
    g.species ? ['Mineral', g.species] : null,
    g.mohs ? ['Hardness', `${g.mohs} Mohs`] : null,
    g.birthstone ? ['Birthstone', g.birthstone] : null,
  ].filter((f): f is [string, string] => f !== null)

  return (
    <article className="surface-ivory">
      {draft ? (
        <p className="bg-[var(--gold-deep)] px-4 py-2 text-center text-[0.875rem] text-ivory">Draft preview: only BALTORO staff can see this page until it is published.</p>
      ) : null}
      <div className="container-x grid gap-12 pt-14 pb-20 lg:grid-cols-12 lg:gap-16 lg:pt-20">
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--bar-h)+var(--nav-h)+2rem)]">
            <Link href="/gem-guide" className="text-[0.875rem] text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Gem Guide
            </Link>
            <h1 className="mt-4 font-display text-[clamp(3rem,2rem+4vw,5.5rem)] leading-[0.95] text-[var(--ink)]">{g.name}</h1>
            {g.urduName ? (
              <p lang="ur" dir="rtl" className="mt-3 text-[1.5rem] text-[var(--ink-soft)]">
                {g.urduName}
              </p>
            ) : null}
            <div className="mt-8 w-40">
              <GemArt form="rough" color={g.color} seed={g.slug} label={`${g.name} crystal`} className="h-auto w-full" />
            </div>
            {facts.length ? (
              <dl className="mt-8 grid gap-3 border-t border-[var(--ink)]/15 pt-5 text-[0.9375rem]">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6">
                    <dt className="text-[var(--ink-soft)]">{k}</dt>
                    <dd className="data text-[var(--ink)]">{v}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </aside>

        <div className="max-w-[68ch] lg:col-span-7 lg:col-start-6">
          {g.sections.map((s, i) => (
            <section key={s.key} aria-labelledby={`g-${s.key}`} className={i ? 'mt-12' : ''}>
              <h2 id={`g-${s.key}`} className="font-display text-[1.875rem] leading-tight text-[var(--ink)]">
                {TITLES[s.key]}
              </h2>
              <Prose text={s.text} className="text-[var(--ink)]" />
            </section>
          ))}

          <div className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[var(--ink)]/15 pt-8">
            <Link
              href={`/gems/${g.slug}`}
              className="facet-frame inline-flex h-12 items-center px-7 text-[0.75rem] font-medium tracking-[0.16em] text-ivory uppercase [--facet-border:var(--ink)] [--facet-fill:var(--ink)] [--facet:9px] hover:[--facet-fill:#2b2a2f]"
            >
              See {g.name.toLowerCase()} in the collection
            </Link>
            <Link href="/policies/treatment-disclosure" className="text-[0.9375rem] text-[var(--gold-deep)] underline-offset-4 hover:underline">
              How we disclose treatments
            </Link>
          </div>
          {g.sources ? <p className="mt-10 text-[0.8125rem] text-[var(--ink-soft)]">{g.sources}</p> : null}
        </div>
      </div>
    </article>
  )
}
