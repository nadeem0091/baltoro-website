import type { Metadata } from 'next'
import Link from 'next/link'

import { getGuideIndex } from '@/lib/guide'
import { getJournal } from '@/lib/journal'

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const metadata: Metadata = {
  title: 'Gem Guide',
  description:
    'What each gem is, its colors, where it is found, how it is treated, how to care for it, and what to look for when buying.',
  alternates: { canonical: '/gem-guide' },
}

export const revalidate = 3600

export default async function GemGuidePage() {
  const [gems, journal] = await Promise.all([getGuideIndex(), getJournal(3)])
  const ready = gems.filter((g) => g.status === 'published')
  const groups = new Map<string, typeof ready>()
  for (const g of ready) groups.set(g.family ?? 'Other gems', [...(groups.get(g.family ?? 'Other gems') ?? []), g])
  const families = [...groups].sort(([a], [b]) => a.localeCompare(b))

  return (
    <div className="surface-ivory">
      <div className="container-x pt-14 pb-24 lg:pt-20">
        <header className="grid gap-6 border-b border-[var(--ink)]/15 pb-12 lg:grid-cols-12">
          <h1 className="font-display text-[clamp(3rem,2rem+4vw,5.5rem)] leading-[0.95] text-[var(--ink)] lg:col-span-6">
            Gem Guide
          </h1>
          <p className="max-w-[48ch] self-end text-[1.1875rem] leading-relaxed text-[var(--ink-soft)] lg:col-span-6">
            What each gem is, the colors it comes in, where it is found, how it is usually treated,
            and what to look for when you buy. Plain facts, every treatment named.
          </p>
        </header>

        {/* Only published guides are public, grouped by family; drafts never show as tiles (A6) */}
        {families.map(([family, list]) => (
          <section key={family} aria-labelledby={`fam-${slugify(family)}`} className="mt-12">
            <h2 id={`fam-${slugify(family)}`} className="label text-[var(--gold-deep)]">
              {family}
            </h2>
            <ul className="mt-4 grid grid-cols-2 border-s border-t border-[var(--ink)]/15 sm:grid-cols-3 lg:grid-cols-4">
              {list.map((g) => (
                <li key={g.slug} className="border-e border-b border-[var(--ink)]/15">
                  <Link href={`/gem-guide/${g.slug}`} className="block min-h-40 p-6 transition-colors hover:bg-[var(--ink)]/[0.04]">
                    <span className="block h-1.5 w-10" style={{ background: g.color }} aria-hidden />
                    <span className="mt-5 block font-display text-[1.75rem] leading-tight text-[var(--ink)]">{g.name}</span>
                    <span className="mt-1 block text-[0.875rem] text-[var(--ink-soft)]">
                      {[g.mohs ? `${g.mohs} Mohs` : null, g.birthstone, g.foundInPakistan ? 'Found in Pakistan' : null].filter(Boolean).join(', ') || 'Read the guide'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {ready.length < gems.length ? (
          <p className="mt-10 text-[0.9375rem] text-[var(--ink-soft)]">More guides coming soon.</p>
        ) : null}

        {journal.length ? (
          <section aria-labelledby="journal" className="mt-24 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2
                id="journal"
                className="font-display text-[2.25rem] leading-tight text-[var(--ink)]"
              >
                Journal
              </h2>
              <p className="mt-3 max-w-[32ch] text-[var(--ink-soft)]">
                Stories from the mountains, the mines and the cutting table.
              </p>
            </div>
            <div className="lg:col-span-8">
              <ul className="grid gap-6">
                {journal.map((p) => (
                  <li key={p.slug} className="border-t border-[var(--ink)]/15 pt-5">
                    <Link href={`/journal/${p.slug}`} className="group block">
                      <span className="font-display text-[1.5rem] text-[var(--ink)] group-hover:text-[var(--gold-deep)]">
                        {p.title}
                      </span>
                      {p.description ? (
                        <span className="mt-1 block max-w-[60ch] text-[0.9375rem] text-[var(--ink-soft)]">
                          {p.description}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/journal"
                className="mt-8 inline-block text-[0.9375rem] text-[var(--gold-deep)] underline-offset-4 hover:underline"
              >
                All Journal stories
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
