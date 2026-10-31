import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { getJournal } from '@/lib/journal'

export const metadata: Metadata = {
  title: 'Journal',
  description: 'Stories from the mountains of Gilgit-Baltistan, the mines and the cutting table.',
  alternates: { canonical: '/journal' },
}

export const revalidate = 3600

const date = (s: string | null) => (s ? new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '')

export default async function JournalPage() {
  const stories = await getJournal(48)
  return (
    <div className="surface-ivory">
      <div className="container-x pt-14 pb-24 lg:pt-20">
        <header className="grid gap-6 border-b border-[var(--ink)]/15 pb-12 lg:grid-cols-12">
          <h1 className="font-display text-[clamp(3rem,2rem+4vw,5.5rem)] leading-[0.95] text-[var(--ink)] lg:col-span-6">Journal</h1>
          <p className="max-w-[44ch] self-end text-[1.1875rem] leading-relaxed text-[var(--ink-soft)] lg:col-span-6">
            Stories from the mountains, the mines and the cutting table.
          </p>
        </header>
        {stories.length ? (
          <ul className="grid gap-x-10 gap-y-14 pt-12 sm:grid-cols-2 lg:grid-cols-3">
            {stories.map((s) => (
              <li key={s.slug}>
                <Link href={`/journal/${s.slug}`} className="group grid gap-4">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[var(--ink)]/[0.06]">
                    {s.image ? <Image src={s.image.url} alt={s.image.alt} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover" /> : null}
                  </div>
                  <p className="text-[0.8125rem] text-[var(--ink-soft)]">{date(s.publishedAt)}</p>
                  <h2 className="font-display text-[1.75rem] leading-tight text-[var(--ink)] group-hover:text-[var(--gold-deep)]">{s.title}</h2>
                  {s.description ? <p className="text-[0.9375rem] text-[var(--ink-soft)]">{s.description}</p> : null}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid justify-items-start gap-4 pt-12">
            <p className="max-w-[52ch] text-[1.0625rem] text-[var(--ink-soft)]">The first stories are on their way. Meanwhile, the Gem Guide explains each gem we sell.</p>
            <Link href="/gem-guide" className="text-[var(--gold-deep)] underline-offset-4 hover:underline">
              Open the Gem Guide
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
