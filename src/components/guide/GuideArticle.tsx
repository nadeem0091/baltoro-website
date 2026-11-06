import Link from 'next/link'
import type { ReactNode } from 'react'

import { WorldMap } from '@/components/maps/WorldMap'
import { Prose } from '@/components/reading/Prose'
import { GemArt } from '@/components/stone/GemArt'
import { StoneCard } from '@/components/stone/StoneCard'
import { formatRangeAmount, monthYear, type MarketSummary } from '@/domain/guide'
import type { GuideView } from '@/lib/guide'
import type { StoneCardView } from '@/lib/views/stone'

import { Cite } from './Cite'
import { PRICE_NOTE, PriceTable } from './PriceTable'
import { TradePrices } from './TradePrices'

const ACTIVITY = { active: 'Active', sporadic: 'Sporadic', historic: 'Historic', unknown: 'Not well documented' } as const
const PREVALENCE = { common: 'Common', occasional: 'Occasional', rare: 'Rare', unknown: 'Not well documented' } as const
const VISIBILITY = { public: 'Public', trade: 'Trade members only', hidden: 'Hidden' } as const
const KIND = { synthetic: 'Synthetic (lab-grown)', simulant: 'Imitation', lookalike: 'Look-alike' } as const

type Props = { g: GuideView; draft?: boolean; stones?: StoneCardView[]; market?: MarketSummary | null }

function Section({ id, title, children, wide = false }: { id: string; title: string; children: ReactNode; wide?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-[calc(var(--bar-h)+var(--nav-h)+1.5rem)] border-t border-[var(--ink)]/15 pt-10 pb-4 first:border-t-0 first:pt-0">
      <h2 id={`${id}-h`} className="font-display text-[clamp(2rem,1.6rem+1.4vw,2.75rem)] leading-[1.02] text-[var(--ink)]">
        {title}
      </h2>
      <div className={wide ? 'mt-6' : 'mt-6 max-w-[68ch]'}>{children}</div>
    </section>
  )
}

/** Footnotes for a whole section, under its text. */
function SectionSources({ cite, numbers }: { cite: string | null; numbers: Map<string, number> }) {
  if (!cite) return null
  return (
    <p className="mt-4 text-[0.8125rem] text-[var(--ink-soft)]">
      Sources for this section
      <Cite cite={cite} numbers={numbers} />
    </p>
  )
}

/**
 * One Gem Guide on the ivory reading surface (Update 02+03 F2): the gem's color range as a band
 * under the title, a sticky contents list, the at-a-glance card, the lab-report properties,
 * types, where it is found (map and table, Pakistan first in weight), prices, treatments,
 * imitations, quality, care, folklore, questions, live stones and numbered sources.
 */
export function GuideArticle({ g, draft = false, stones = [], market = null }: Props) {
  const numbers = new Map(g.sources.map((s) => [s.key, s.n]))
  const name = g.name
  const lower = name.toLowerCase()
  const showPrices = g.priceVisibility !== 'hidden' || (g.prices?.length ?? 0) > 0

  const toc: { id: string; label: string }[] = [
    g.about || g.colorNotes ? { id: 'about', label: `About ${lower}` } : null,
    g.properties.length ? { id: 'properties', label: 'Properties' } : null,
    g.types.length ? { id: 'types', label: 'Types' } : null,
    g.localities.length || g.mapPoints.length || g.localitiesIntro ? { id: 'found', label: 'Where it’s found' } : null,
    showPrices || g.priceFactors ? { id: 'prices', label: 'Price guide' } : null,
    g.treatments.length || g.treatmentsIntro ? { id: 'treatments', label: 'Treatments' } : null,
    g.imitations.length ? { id: 'imitations', label: 'Synthetics and look-alikes' } : null,
    g.quality ? { id: 'quality', label: 'Judging quality' } : null,
    g.care ? { id: 'care', label: 'Care' } : null,
    g.folklore ? { id: 'folklore', label: 'Folklore' } : null,
    g.faq.length ? { id: 'faq', label: 'Questions' } : null,
    stones.length ? { id: 'shop', label: `Shop ${lower}` } : null,
    g.sources.length ? { id: 'sources', label: 'Sources' } : null,
  ].filter((t): t is { id: string; label: string } => t !== null)

  const glance: [string, string | null][] = [
    ['Family', g.glance.family],
    ['Colors', g.glance.colorRange],
    ['Hardness', g.glance.hardness ? `${g.glance.hardness} Mohs` : null],
    ['Daily wear', g.glance.durability],
    ['Birthstone', g.glance.birthstone],
    ['Anniversary', g.glance.anniversary],
    ['Main origins', g.glance.mainOrigins],
    ['Price', g.glance.priceOverview],
    [
      'Found in Pakistan',
      g.glance.pakistan === 'yes' ? (g.glance.pakistanNote ? `Yes. ${g.glance.pakistanNote}` : 'Yes') : g.glance.pakistan === 'no' ? 'Not known from Pakistan' : null,
    ],
  ]
  const glanceRows = glance.filter((r): r is [string, string] => Boolean(r[1]))
  const reviewed = monthYear(g.lastReviewed)

  return (
    <article className="surface-ivory">
      {draft ? (
        <p className="bg-[var(--gold-deep)] px-4 py-2 text-center text-[0.875rem] text-ivory">
          {g.status === 'review' ? 'In review' : 'Draft'} preview: only BALTORO staff can see this page until the Owner publishes it.
        </p>
      ) : null}

      {/* Title and at a glance */}
      <header className="container-x grid gap-10 pt-12 pb-10 lg:grid-cols-12 lg:gap-16 lg:pt-20">
        <div className="lg:col-span-7">
          <nav aria-label="Breadcrumb" className="text-[0.875rem] text-[var(--ink-soft)]">
            <Link href="/gem-guide" className="text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Gem Guide
            </Link>
            {g.glance.family && g.glance.family !== name ? <span> / {g.glance.family}</span> : null}
          </nav>
          <h1 className="mt-5 font-display text-[clamp(3.25rem,2rem+5vw,6.5rem)] leading-[0.92] font-light text-[var(--ink)]">{name}</h1>
          {g.gem.urduName ? (
            <p lang="ur" dir="rtl" className="mt-3 text-[1.5rem] text-[var(--ink-soft)]">
              {g.gem.urduName}
            </p>
          ) : null}
          {g.summary ? <p className="mt-6 max-w-[54ch] text-[1.1875rem] leading-[1.6] text-[var(--ink)]">{g.summary}</p> : null}
        </div>
        {glanceRows.length ? (
          <aside aria-labelledby="glance-h" className="lg:col-span-5">
            <div className="facet-frame p-6 [--facet-border:color-mix(in_oklab,var(--ink)_22%,transparent)] [--facet-fill:color-mix(in_oklab,var(--ivory)_92%,var(--ink))] [--facet:22px] sm:p-7">
              <div className="flex items-start justify-between gap-6">
                <h2 id="glance-h" className="label text-[var(--gold-deep)]">
                  At a glance
                  <Cite cite={g.glance.cite} numbers={numbers} />
                </h2>
                <GemArt form="rough" color={g.gem.color} seed={g.slug} label={`${name} crystal (drawing)`} priority className="-mt-2 h-auto w-14 shrink-0" />
              </div>
              <dl className="mt-4 grid gap-0 text-[0.9375rem]">
                {glanceRows.map(([k, v]) => (
                  <div key={k} className="grid gap-1 border-t sm:grid-cols-[8.5rem_1fr] sm:gap-4 border-[var(--ink)]/12 py-2.5 first:border-t-0">
                    <dt className="text-[var(--ink-soft)]">{k}</dt>
                    <dd className="text-[var(--ink)]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        ) : null}
      </header>

      {/* The gem's color range: the one bold element of the page (Part C shades) */}
      {g.colorStrip.length ? (
        <div className="container-x">
          <figure aria-labelledby="range-cap">
            <ul className="flex h-16 overflow-hidden sm:h-20" aria-label={`${name} color range`}>
              {g.colorStrip.map((c) => (
                <li key={c.name} className="min-w-0 flex-1">
                  <Link
                    href={c.href}
                    title={c.name}
                    aria-label={`${c.name}: see stones in this color`}
                    className="block h-full transition-[flex] focus-visible:outline-offset-[-3px]"
                    style={{ background: c.css }}
                  />
                </li>
              ))}
            </ul>
            <figcaption id="range-cap" className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-[var(--ink-soft)]">
              {g.colorStrip.map((c) => (
                <span key={c.name}>{c.name}</span>
              ))}
            </figcaption>
          </figure>
        </div>
      ) : null}

      <div className="container-x grid gap-10 pt-14 pb-20 lg:grid-cols-12 lg:gap-16">
        {/* Contents: sticky on large screens, a folding list on phones */}
        <nav aria-label="On this page" className="lg:col-span-3">
          <details className="group border-y border-[var(--ink)]/15 py-3 lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between text-[0.9375rem] text-[var(--ink)]">
              On this page
              <span aria-hidden className="text-[var(--gold-deep)] transition-transform group-open:rotate-45">+</span>
            </summary>
            <ol className="mt-3 grid gap-2 text-[0.9375rem]">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="text-[var(--ink-soft)] hover:text-[var(--ink)]">
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
          </details>
          <div className="hidden lg:sticky lg:top-[calc(var(--bar-h)+var(--nav-h)+2rem)] lg:block">
            <p className="label text-[var(--gold-deep)]">On this page</p>
            <ol className="mt-4 grid gap-2.5 border-s border-[var(--ink)]/15 ps-4 text-[0.9375rem]">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]">
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <div className="grid min-w-0 gap-12 lg:col-span-9">
          {g.about || g.colorNotes ? (
            <Section id="about" title={`About ${lower}`}>
              {g.about ? <Prose text={g.about} className="text-[var(--ink)]" /> : null}
              {g.colorNotes ? (
                <>
                  <h3 className="mt-10 font-display text-[1.625rem] leading-tight">Color</h3>
                  <Prose text={g.colorNotes} className="text-[var(--ink)]" />
                </>
              ) : null}
              <SectionSources cite={g.aboutCite} numbers={numbers} />
            </Section>
          ) : null}

          {g.properties.length ? (
            <Section id="properties" title="Properties" wide>
              {/* The lab-report table */}
              <div className="facet-frame max-w-[52rem] [--facet-border:color-mix(in_oklab,var(--ink)_30%,transparent)] [--facet-fill:var(--ivory)] [--facet:22px]">
                <div className="flex items-baseline justify-between gap-4 border-b border-[var(--ink)]/20 px-5 py-3 sm:px-7">
                  <p className="label text-[var(--ink-soft)]">Gemological properties</p>
                  <p className="data text-[0.8125rem] text-[var(--ink-soft)]">{g.glance.family ?? name}</p>
                </div>
                <dl className="px-5 sm:px-7">
                  {g.properties.map((p) => (
                    <div key={p.label} className="grid gap-1 border-b border-dashed border-[var(--ink)]/15 py-3 last:border-b-0 sm:grid-cols-[13rem_1fr] sm:gap-6">
                      <dt className="text-[0.875rem] text-[var(--ink-soft)]">{p.label}</dt>
                      <dd className="data text-[0.9375rem] text-[var(--ink)]">{p.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className="mt-3 text-[0.8125rem] text-[var(--ink-soft)]">
                Typical values from the sources below; a single stone can fall outside them.
                <Cite cite={g.propertiesCite} numbers={numbers} />
              </p>
            </Section>
          ) : null}

          {g.types.length ? (
            <Section id="types" title="Types" wide>
              <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
                {g.types.map((t) => {
                  const body = (
                    <>
                      <span className="facet block aspect-square overflow-hidden bg-obsidian [--facet:14px]">
                        <span className="spotlight flex h-full items-center justify-center p-[18%]" style={{ ['--glow' as string]: t.color }}>
                          <GemArt form="rough" color={t.color} seed={`${g.slug}-${t.name}`} label={`${t.name} crystal (drawing)`} className="h-auto w-full" />
                        </span>
                      </span>
                      <span className="mt-3 block font-display text-[1.375rem] leading-tight text-[var(--ink)]">{t.name}</span>
                      {t.colors ? <span className="mt-1 block text-[0.875rem] text-[var(--ink-soft)]">{t.colors}</span> : null}
                      {t.rarity ? <span className="mt-1 block text-[0.8125rem] text-[var(--ink-soft)]">Rarity: {t.rarity}</span> : null}
                    </>
                  )
                  return (
                    <li key={t.name}>
                      {t.href ? (
                        <Link href={t.href} className="group block">
                          {body}
                          <span className="mt-2 block text-[0.8125rem] text-[var(--gold-deep)] group-hover:underline">See {t.name.toLowerCase()} stones</span>
                        </Link>
                      ) : (
                        body
                      )}
                    </li>
                  )
                })}
              </ul>
              <div className="mt-12 grid max-w-[68ch] gap-10">
                {g.types
                  .filter((t) => t.description || t.tellApart)
                  .map((t) => (
                    <div key={t.name}>
                      <h3 className="font-display text-[1.75rem] leading-tight">
                        {t.name}
                        <Cite cite={t.cite} numbers={numbers} />
                      </h3>
                      {t.description ? <Prose text={t.description} className="text-[var(--ink)]" /> : null}
                      {t.tellApart ? (
                        <p className="mt-3 text-[0.9375rem] text-[var(--ink-soft)]">
                          <span className="text-[var(--ink)]">How to tell it apart: </span>
                          {t.tellApart}
                        </p>
                      ) : null}
                    </div>
                  ))}
              </div>
            </Section>
          ) : null}

          {g.localities.length || g.mapPoints.length || g.localitiesIntro ? (
            <Section id="found" title="Where it’s found" wide>
              {g.localitiesIntro ? <Prose text={g.localitiesIntro} className="max-w-[68ch] text-[var(--ink)]" /> : null}
              {g.mapPoints.length ? (
                <div className="mt-8 bg-obsidian p-4 text-ivory sm:p-6">
                  <WorldMap points={g.mapPoints} />
                </div>
              ) : null}
              {g.localities.length ? (
                <table className="mt-8 w-full border-collapse text-[0.9375rem]">
                  <caption className="sr-only">Known localities</caption>
                  <thead className="sr-only md:not-sr-only">
                    <tr className="border-b border-[var(--ink)]/25 text-[0.8125rem] text-[var(--ink-soft)]">
                      <th scope="col" className="px-3 pb-3 text-start font-normal">Place</th>
                      <th scope="col" className="px-3 pb-3 text-start font-normal">What it produces</th>
                      <th scope="col" className="px-3 pb-3 text-start font-normal">Mining</th>
                      <th scope="col" className="px-3 pb-3 text-start font-normal">Reputation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.localities.map((l, i) => {
                      const place = [l.locality, l.region].filter(Boolean).join(', ')
                      return (
                        <tr
                          key={i}
                          className={`block border-b border-[var(--ink)]/12 px-3 py-4 md:table-row md:p-0 ${l.pakistan ? 'border-s-2 border-s-[var(--gold-deep)] bg-[color-mix(in_oklab,var(--gold)_12%,var(--ivory))]' : ''}`}
                        >
                          <th scope="row" className="block text-start font-normal md:table-cell md:px-3 md:py-3 md:align-top">
                            <span className="font-display text-[1.25rem] leading-tight text-[var(--ink)]">
                              {l.href ? (
                                <Link href={l.href} className="underline-offset-4 hover:underline">
                                  {l.country}
                                </Link>
                              ) : (
                                l.country
                              )}
                            </span>
                            {place ? <span className="block text-[0.875rem] text-[var(--ink-soft)]">{place}</span> : null}
                            {l.gb ? <span className="label mt-1 block text-[var(--gold-deep)]">Gilgit-Baltistan</span> : null}
                          </th>
                          <td className="block pt-2 md:table-cell md:px-3 md:py-3 md:align-top">
                            {l.produces ?? 'Not well documented'}
                            <Cite cite={l.cite} numbers={numbers} />
                          </td>
                          <td className="block pt-1 text-[var(--ink-soft)] before:me-2 before:content-['Mining:'] md:table-cell md:px-3 md:py-3 md:align-top md:before:content-none">
                            {ACTIVITY[l.activity]}
                          </td>
                          <td className="block pt-1 text-[var(--ink-soft)] md:table-cell md:px-3 md:py-3 md:align-top">{l.reputation}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              ) : null}
              <p className="mt-4 max-w-[68ch] text-[0.8125rem] text-[var(--ink-soft)]">
                Places are shown at area level, never as mine points. Origin can often be confirmed only by an advanced laboratory, and not always.
              </p>
            </Section>
          ) : null}

          {showPrices || g.priceFactors ? (
            <Section id="prices" title="Price guide" wide>
              {draft ? (
                <p className="mb-6 border border-dashed border-[var(--gold-deep)] px-4 py-2 text-[0.875rem] text-[var(--ink)]">
                  Staff note: the price guide is set to {VISIBILITY[g.priceVisibility]}.{g.priceVisibility === 'public' ? '' : ' Visitors do not see the table below.'}
                </p>
              ) : null}
              {g.priceFactors ? <Prose text={g.priceFactors} className="max-w-[68ch] text-[var(--ink)]" /> : null}
              {g.prices ? (
                <PriceTable rows={g.prices} numbers={numbers} />
              ) : g.priceVisibility === 'trade' ? (
                <TradePrices slug={g.slug} sources={[...numbers]} />
              ) : (
                <p className="mt-6 max-w-[60ch] text-[0.9375rem] text-[var(--ink-soft)]">{PRICE_NOTE}</p>
              )}
              {market ? (
                <div className="mt-10 max-w-[44rem] border-t border-[var(--ink)]/25 pt-6">
                  <h3 className="font-display text-[1.625rem] leading-tight">BALTORO market data</h3>
                  <p className="mt-3 text-[var(--ink)]">
                    Median <span className="data">{formatRangeAmount(market.medianPerCt, market.currency)}</span> per carat across{' '}
                    <span className="data">{market.count}</span> completed sales on BALTORO, ranging from{' '}
                    <span className="data">{formatRangeAmount(market.lowPerCt, market.currency)}</span> to{' '}
                    <span className="data">{formatRangeAmount(market.highPerCt, market.currency)}</span>.
                  </p>
                  <p className="mt-2 text-[0.8125rem] text-[var(--ink-soft)]">Aggregated and anonymous. No single sale is shown.</p>
                </div>
              ) : null}
            </Section>
          ) : null}

          {g.treatments.length || g.treatmentsIntro ? (
            <Section id="treatments" title="Treatments" wide>
              {g.treatmentsIntro ? <Prose text={g.treatmentsIntro} className="max-w-[68ch] text-[var(--ink)]" /> : null}
              {g.treatments.length ? (
                <dl className="mt-8 grid gap-0 border-t border-[var(--ink)]/25">
                  {g.treatments.map((t) => (
                    <div key={t.treatment} className="grid gap-3 border-b border-[var(--ink)]/12 py-5 md:grid-cols-[14rem_1fr] md:gap-8">
                      <dt>
                        <span className="font-display text-[1.375rem] leading-tight text-[var(--ink)]">{t.treatment}</span>
                        <Cite cite={t.cite} numbers={numbers} />
                        <span className="block text-[0.875rem] text-[var(--ink-soft)]">{PREVALENCE[t.prevalence]}</span>
                      </dt>
                      <dd className="grid gap-x-8 gap-y-2 text-[0.9375rem] sm:grid-cols-2">
                        {(
                          [
                            ['Stability', t.stability],
                            ['Detection', t.detection],
                            ['Value', t.valueEffect],
                            ['Care', t.care],
                          ] as const
                        )
                          .filter(([, v]) => v)
                          .map(([k, v]) => (
                            <p key={k}>
                              <span className="text-[var(--ink-soft)]">{k}: </span>
                              {v}
                            </p>
                          ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <p className="mt-4 text-[0.9375rem]">
                <Link href="/policies/treatment-disclosure" className="text-[var(--gold-deep)] underline underline-offset-4">
                  How BALTORO discloses treatments
                </Link>
              </p>
            </Section>
          ) : null}

          {g.imitations.length ? (
            <Section id="imitations" title="Synthetics and look-alikes">
              <dl className="grid gap-6">
                {g.imitations.map((m) => (
                  <div key={m.name} className="border-s border-[var(--ink)]/20 ps-5">
                    <dt>
                      <span className="font-display text-[1.375rem] leading-tight">{m.name}</span>
                      <Cite cite={m.cite} numbers={numbers} />
                      <span className="block text-[0.8125rem] text-[var(--ink-soft)]">{KIND[m.kind]}</span>
                    </dt>
                    {m.howToTell ? <dd className="mt-2 text-[var(--ink)]">{m.howToTell}</dd> : null}
                  </div>
                ))}
              </dl>
            </Section>
          ) : null}

          {g.quality ? (
            <Section id="quality" title="Judging quality">
              <Prose text={g.quality} className="text-[var(--ink)]" />
              <SectionSources cite={g.qualityCite} numbers={numbers} />
            </Section>
          ) : null}

          {g.care ? (
            <Section id="care" title="Care">
              <Prose text={g.care} className="text-[var(--ink)]" />
              <SectionSources cite={g.careCite} numbers={numbers} />
            </Section>
          ) : null}

          {g.folklore ? (
            <Section id="folklore" title="Folklore">
              <p className="mb-4 text-[0.875rem] text-[var(--ink-soft)]">Legends and history as they are told. They are not claims of fact about any stone.</p>
              <Prose text={g.folklore} className="text-[var(--ink)]" />
              <SectionSources cite={g.folkloreCite} numbers={numbers} />
            </Section>
          ) : null}

          {g.faq.length ? (
            <Section id="faq" title="Questions">
              <div className="border-t border-[var(--ink)]/20">
                {g.faq.map((f) => (
                  <details key={f.question} className="group border-b border-[var(--ink)]/20 py-4">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-[1.0625rem] text-[var(--ink)]">
                      {f.question}
                      <span aria-hidden className="mt-0.5 text-[var(--gold-deep)] transition-transform duration-300 group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-[var(--ink)]">
                      {f.answer}
                      <Cite cite={f.cite} numbers={numbers} />
                    </p>
                  </details>
                ))}
              </div>
            </Section>
          ) : null}

          {stones.length ? (
            <section id="shop" aria-labelledby="shop-h" className="scroll-mt-[calc(var(--bar-h)+var(--nav-h)+1.5rem)] bg-obsidian px-5 py-10 text-ivory sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="shop-h" className="font-display text-[clamp(2rem,1.6rem+1.4vw,2.75rem)] leading-[1.02]">
                  Shop {lower}
                </h2>
                <Link href={`/gems/${g.gem.slug}`} className="text-[0.9375rem] text-glacier underline-offset-4 hover:underline">
                  See every {lower} in the collection
                </Link>
              </div>
              <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
                {stones.map((s) => (
                  <li key={s.id}>
                    <StoneCard stone={s} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {g.sources.length ? (
            <section id="sources" aria-labelledby="sources-h" className="scroll-mt-[calc(var(--bar-h)+var(--nav-h)+1.5rem)] border-t border-[var(--ink)]/15 pt-10">
              <h2 id="sources-h" className="font-display text-[1.875rem] leading-tight">
                Sources
              </h2>
              <ol className="mt-6 grid max-w-[76ch] gap-3 text-[0.875rem] text-[var(--ink-soft)]">
                {g.sources.map((s) => (
                  <li key={s.key} id={`source-${s.n}`} className="grid scroll-mt-[calc(var(--bar-h)+var(--nav-h)+1.5rem)] grid-cols-[2rem_1fr] gap-2">
                    <span className="data text-[var(--gold-deep)]">{s.n}</span>
                    <span>
                      {s.url ? (
                        <a href={s.url} rel="noopener noreferrer" target="_blank" className="text-[var(--ink)] underline decoration-[var(--ink)]/30 underline-offset-4 hover:decoration-[var(--ink)]">
                          {s.title}
                        </a>
                      ) : (
                        <span className="text-[var(--ink)]">{s.title}</span>
                      )}
                      {s.publisher ? `. ${s.publisher}` : ''}
                      {s.published ? `, ${s.published}` : ''}
                      {s.accessed ? `. Read ${monthYear(s.accessed)}.` : '.'}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <footer className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[var(--ink)]/15 pt-8 text-[0.9375rem]">
            <Link
              href={`/gems/${g.gem.slug}`}
              className="facet-frame inline-flex h-12 items-center px-7 text-[0.75rem] font-medium tracking-[0.16em] text-ivory uppercase [--facet-border:var(--ink)] [--facet-fill:var(--ink)] [--facet:9px] hover:[--facet-fill:#2b2a2f]"
            >
              See {lower} in the collection
            </Link>
            {reviewed ? <p className="text-[var(--ink-soft)]">Last reviewed {reviewed}</p> : null}
          </footer>
        </div>
      </div>
    </article>
  )
}
