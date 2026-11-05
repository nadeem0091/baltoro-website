import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { VideoCard } from '@/components/video/VideoCard'
import { getJournalPresence, getVideos } from '@/lib/videos'

export const metadata: Metadata = {
  title: 'Videos',
  description: 'Videos from the mines, the sorting table and the cutting wheel.',
  alternates: { canonical: '/videos' },
}

export const revalidate = 3600

export default async function VideosPage() {
  const [videos, presence] = await Promise.all([getVideos(60), getJournalPresence()])
  // No empty page in public (A6): it exists once the first video is published
  if (!videos.length) notFound()
  return (
    <div className="container-x pt-14 pb-24 lg:pt-20">
      <header className="grid gap-6 border-b border-hairline pb-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="label text-gold">Journal</p>
          <h1 className="mt-4 font-display text-[clamp(3rem,2rem+4vw,5.5rem)] leading-[0.95] font-light text-ivory">Videos</h1>
        </div>
        <div className="grid gap-5 self-end lg:col-span-6">
          <p className="max-w-[44ch] text-[1.1875rem] leading-relaxed text-mist">
            From the mines, the sorting table and the cutting wheel.
          </p>
          {presence.stories > 0 ? (
            <Link href="/journal" className="justify-self-start text-[0.9375rem] text-glacier underline-offset-4 hover:underline">
              Read the stories
            </Link>
          ) : null}
        </div>
      </header>
      <ul className="grid gap-x-10 gap-y-14 pt-12 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((v, i) => (
          <li key={v.slug}>
            <VideoCard video={v} eager={i < 3} />
          </li>
        ))}
      </ul>
    </div>
  )
}
