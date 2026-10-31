import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import RichText from '@/components/RichText'
import { JsonLd } from '@/components/seo/JsonLd'
import { getServerSideURL } from '@/utilities/getURL'
import { getJournal, getStory } from '@/lib/journal'
import type { Media } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 3600

export async function generateStaticParams() {
  return (await getJournal(100)).map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = await getStory((await params).slug, false)
  if (!story) return {}
  return {
    title: story.meta?.title || story.title,
    description: story.meta?.description ?? undefined,
    alternates: { canonical: `/journal/${story.slug}` },
  }
}

export default async function StoryPage({ params }: Props) {
  const { isEnabled: draft } = await draftMode()
  const story = await getStory((await params).slug, draft)
  if (!story) notFound()
  const hero = story.heroImage && typeof story.heroImage === 'object' ? (story.heroImage as Media) : null
  const date = story.publishedAt ? new Date(story.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : null

  const url = `${getServerSideURL()}/journal/${story.slug}`
  return (
    <article className="surface-ivory">
      {!draft ? (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: story.title,
            description: story.meta?.description ?? undefined,
            datePublished: story.publishedAt ?? undefined,
            dateModified: story.updatedAt,
            image: hero?.url ? [hero.url] : undefined,
            url,
            mainEntityOfPage: url,
          }}
        />
      ) : null}
      {draft ? <p className="bg-[var(--gold-deep)] px-4 py-2 text-center text-[0.875rem] text-ivory">Preview: this story may not be published yet.</p> : null}
      <header className="container-x max-w-[56rem] pt-14 pb-10 lg:pt-20">
        <Link href="/journal" className="text-[0.875rem] text-[var(--gold-deep)] underline-offset-4 hover:underline">
          Journal
        </Link>
        <h1 className="mt-5 font-display text-[clamp(2.5rem,1.8rem+3vw,4.5rem)] leading-[1] text-[var(--ink)]">{story.title}</h1>
        {date ? <p className="mt-5 text-[0.875rem] text-[var(--ink-soft)]">{date}</p> : null}
      </header>
      {hero?.url ? (
        <div className="container-x max-w-[72rem]">
          <div className="relative aspect-[16/9] overflow-hidden bg-[var(--ink)]/[0.06]">
            <Image src={hero.url} alt={hero.alt || story.title} fill priority sizes="(min-width: 1152px) 72rem, 100vw" className="object-cover" />
          </div>
        </div>
      ) : null}
      <div className="container-x max-w-[44rem] pt-12 pb-24">
        <RichText
          data={story.content}
          enableGutter={false}
          enableProse={false}
          className="prose prose-lg max-w-none prose-headings:font-display prose-headings:font-normal [--tw-prose-body:var(--ink)] [--tw-prose-bold:var(--ink)] [--tw-prose-bullets:var(--ink-soft)] [--tw-prose-headings:var(--ink)] [--tw-prose-hr:color-mix(in_oklab,var(--ink)_15%,transparent)] [--tw-prose-links:var(--gold-deep)] [--tw-prose-quotes:var(--ink-soft)]"
        />
      </div>
    </article>
  )
}
