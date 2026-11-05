import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Monogram } from '@/components/brand/Monogram'
import { VideoCard } from '@/components/video/VideoCard'
import { getJournal } from '@/lib/journal'
import { getVideos } from '@/lib/videos'

export const metadata: Metadata = {
  title: 'Journal',
  description: 'Stories from the mountains of Gilgit-Baltistan, the mines and the cutting table.',
  alternates: { canonical: '/journal' },
}

export const revalidate = 3600

const date = (s: string | null) =>
  s
    ? new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : ''

export default async function JournalPage() {
  const [stories, videos] = await Promise.all([getJournal(48), getVideos(4)])
  // No empty Journal in public (A6): the page exists once the first story or video is published
  if (!stories.length && !videos.length) notFound()
  return (
    <div className="surface-ivory">
      <div className="container-x pt-14 pb-24 lg:pt-20">
        <header className="grid gap-6 border-b border-[var(--ink)]/15 pb-12 lg:grid-cols-12">
          <h1 className="font-display text-[clamp(3rem,2rem+4vw,5.5rem)] leading-[0.95] text-[var(--ink)] lg:col-span-6">
            Journal
          </h1>
          <p className="max-w-[44ch] self-end text-[1.1875rem] leading-relaxed text-[var(--ink-soft)] lg:col-span-6">
            Stories from the mountains, the mines and the cutting table.
          </p>
        </header>
        {videos.length ? (
          <section aria-labelledby="journal-videos" className="border-b border-[var(--ink)]/15 py-12">
            <div className="flex items-baseline justify-between gap-6">
              <h2 id="journal-videos" className="label text-[var(--gold-deep)]">Videos</h2>
              <Link href="/videos" className="text-[0.9375rem] text-[var(--gold-deep)] underline-offset-4 hover:underline">All videos</Link>
            </div>
            <ul className="mt-8 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {videos.slice(0, 3).map((v) => (
                <li key={v.slug}>
                  <VideoCard video={v} tone="ivory" eager />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <ul className="grid gap-x-10 gap-y-14 pt-12 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map((s) => (
            <li key={s.slug}>
              <Link href={`/journal/${s.slug}`} className="group grid gap-4">
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--ink)]/[0.06]">
                  {s.image ? (
                    <Image
                      src={s.image.url}
                      alt={s.image.alt}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <Monogram className="absolute start-1/2 top-1/2 h-16 w-auto -translate-x-1/2 -translate-y-1/2 opacity-50" />
                  )}
                </div>
                <p className="text-[0.8125rem] text-[var(--ink-soft)]">{date(s.publishedAt)}</p>
                <h2 className="font-display text-[1.75rem] leading-tight text-[var(--ink)] group-hover:text-[var(--gold-deep)]">
                  {s.title}
                </h2>
                {s.description ? (
                  <p className="text-[0.9375rem] text-[var(--ink-soft)]">{s.description}</p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
