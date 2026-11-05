import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/seo/JsonLd'
import { VideoCard, videoDate } from '@/components/video/VideoCard'
import { VideoPlayer } from '@/components/video/VideoPlayer'
import { youtubeEmbedUrl, youtubeThumb, youtubeWatchUrl } from '@/domain/youtube'
import { VIDEO_KINDS } from '@/lib/video-view'
import { getVideo, getVideos } from '@/lib/videos'
import { getServerSideURL } from '@/utilities/getURL'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 3600

// Built on first visit, then cached (empty list keeps builds fast)
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const video = await getVideo((await params).slug)
  if (!video) return {}
  const image = video.posterUrl ?? (video.youtubeId ? youtubeThumb(video.youtubeId) : undefined)
  return {
    title: video.title,
    description: video.summary ?? undefined,
    alternates: { canonical: `/videos/${video.slug}` },
    openGraph: image ? { images: [image] } : undefined,
  }
}

export default async function VideoPage({ params }: Props) {
  const video = await getVideo((await params).slug)
  if (!video) notFound()
  const more = (await getVideos(7)).filter((v) => v.slug !== video.slug).slice(0, 3)
  const date = videoDate(video.publishedAt)
  const url = `${getServerSideURL()}/videos/${video.slug}`
  const thumb = video.posterUrl ?? (video.youtubeId ? youtubeThumb(video.youtubeId) : null)

  return (
    <article className="container-x pt-10 pb-24 lg:pt-14">
      {thumb ? (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'VideoObject',
            name: video.title,
            description: video.summary ?? video.title,
            thumbnailUrl: [thumb],
            uploadDate: video.publishedAt ?? video.updatedAt,
            url,
            ...(video.youtubeId ? { embedUrl: youtubeEmbedUrl(video.youtubeId).split('?')[0] } : { contentUrl: video.fileUrl }),
          }}
        />
      ) : null}
      <Link href="/videos" className="text-[0.875rem] text-glacier underline-offset-4 hover:underline">
        All videos
      </Link>
      <div className="mt-6 max-w-[72rem]">
        <VideoPlayer title={video.title} youtubeId={video.youtubeId} fileUrl={video.fileUrl} posterUrl={video.posterUrl} />
      </div>
      <div className="mt-10 grid max-w-[72rem] gap-10 lg:grid-cols-12">
        <header className="lg:col-span-8">
          <p className="label text-gold">
            {VIDEO_KINDS[video.kind] ?? VIDEO_KINDS.other}
            {date ? <span className="data ms-3 tracking-normal text-mist normal-case">{date}</span> : null}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.25rem,1.6rem+2.6vw,4rem)] leading-[1] font-light text-ivory">{video.title}</h1>
          {video.summary ? <p className="mt-6 max-w-[60ch] text-[1.0625rem] leading-relaxed whitespace-pre-line text-mist">{video.summary}</p> : null}
        </header>
        <dl className="grid content-start gap-6 border-t border-hairline pt-6 text-[0.9375rem] lg:col-span-4 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
          {video.gems.length ? (
            <div>
              <dt className="label text-mist">Gems shown</dt>
              <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {video.gems.map((g) => (
                  <Link key={g.href} href={g.href} className="text-glacier underline-offset-4 hover:underline">
                    {g.name}
                  </Link>
                ))}
              </dd>
            </div>
          ) : null}
          {video.origin ? (
            <div>
              <dt className="label text-mist">Mine area</dt>
              <dd className="mt-2 text-ivory">{video.origin}</dd>
            </div>
          ) : null}
          {video.youtubeId ? (
            <div>
              <dt className="sr-only">On YouTube</dt>
              <dd>
                <a href={youtubeWatchUrl(video.youtubeId)} rel="noopener" target="_blank" className="text-glacier underline-offset-4 hover:underline">
                  Watch on YouTube
                </a>
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      {more.length ? (
        <section aria-labelledby="more-videos" className="mt-20 border-t border-hairline pt-12">
          <h2 id="more-videos" className="label text-gold">
            More videos
          </h2>
          <ul className="mt-8 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((v) => (
              <li key={v.slug}>
                <VideoCard video={v} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  )
}
