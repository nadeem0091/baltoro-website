import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { replyLabel } from '@/domain/response-time'

import { VerifiedSellerMark } from '@/components/brand/Marks'
import { ReviewList, Stars } from '@/components/marketplace/Reviews'
import { ShopMark } from '@/components/marketplace/SellerCard'
import { StoneCard } from '@/components/stone/StoneCard'
import { ButtonLink } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { parseFilters } from '@/lib/catalog/filters'
import { getCatalogPage } from '@/lib/catalog/queries'
import { getStorefront } from '@/lib/marketplace/directory'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 600

// Each storefront is built on its first visit, then served from the cache (Update 02+03 A1)
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = /^[a-z0-9-]{1,60}$/.test(slug) ? await getStorefront(slug) : null
  if (!data) return {}
  const s = data.seller
  return {
    title: s.shopName,
    description: s.tagline ?? `${s.shopName}: a verified seller on BALTORO${s.country ? ` from ${s.country}` : ''}.`,
    alternates: { canonical: `/sellers/${s.slug}` },
  }
}

export default async function StorefrontPage({ params }: Props) {
  const { slug } = await params
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) notFound()
  const data = await getStorefront(slug)
  if (!data) notFound()
  const { seller: s, reviews } = data
  const filters = { ...parseFilters({}), seller: s.slug, availability: 'all' as const, page: 1 }
  const stones = await getCatalogPage(filters)
  const live = stones.stones.filter((x) => x.status !== 'sold')
  const sold = stones.stones.filter((x) => x.status === 'sold')
  type Fact = { k: string; v: string; extra?: React.ReactNode }
  const facts: Fact[] = (
    [
    s.rating !== null && s.ratingCount ? { k: 'Rating', v: `${s.rating.toFixed(1)} / 5`, extra: <Stars value={s.rating} /> } : null,
    { k: 'Completed sales', v: String(s.sales) },
    { k: 'Member since', v: String(new Date(s.memberSince).getFullYear()) },
      replyLabel(s.responseHours) ? { k: 'Replies', v: replyLabel(s.responseHours)!.replace('Usually replies ', '') } : null,
    ] as (Fact | null)[]
  ).filter((x): x is Fact => x !== null)

  return (
    <div className="pb-24">
      <div className="relative h-40 overflow-hidden bg-basalt sm:h-56 lg:h-72">
        {s.banner ? <Image src={s.banner} alt="" fill priority sizes="100vw" className="object-cover opacity-80" /> : <div className="contours absolute inset-0 opacity-60" aria-hidden />}
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian to-transparent" aria-hidden />
      </div>

      <div className="container-x">
        <header className="relative -mt-12 grid gap-8 border-b border-hairline pb-10 lg:grid-cols-12">
          <div className="flex items-end gap-5 lg:col-span-8">
            <ShopMark seller={s} size={96} />
            <div className="min-w-0 pb-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-d2 text-ivory">{s.shopName}</h1>
                {s.verified ? <VerifiedSellerMark className="size-7" /> : null}
                {s.isSample ? <Tag tone="quiet">Sample</Tag> : null}
              </div>
              <p className="mt-2 text-mist">
                {[s.city, s.country].filter(Boolean).join(', ')}
                {s.verified ? <span className="ms-3 text-glacier">Verified Seller</span> : null}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 self-end lg:col-span-4">
            {facts.map((f) => (
              <div key={f.k}>
                <dt className="text-[0.8125rem] text-mist">{f.k}</dt>
                <dd className="data mt-1 flex items-center gap-2 text-ivory">
                  {f.v} {f.extra}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="grid gap-12 py-12 lg:grid-cols-12">
          <section aria-labelledby="story" className="lg:col-span-7">
            <h2 id="story" className="sr-only">
              About {s.shopName}
            </h2>
            {s.tagline ? <p className="mb-5 font-display text-[1.75rem] leading-tight text-ivory">{s.tagline}</p> : null}
            {s.about ? (
              <div className="grid max-w-[65ch] gap-4 text-ivory/90">
                {s.about.split(/\n{2,}/).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            ) : null}
          </section>
          <aside className="grid content-start gap-6 lg:col-span-4 lg:col-start-9">
            {s.specialties.length ? (
              <div>
                <p className="label text-mist">Specialties</p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {s.specialties.map((g) => (
                    <li key={g.slug}>
                      <Link href={`/gems/${g.slug}`} className="inline-flex min-h-9 items-center gap-2 text-ivory hover:text-gold">
                        <span className="size-2.5 rotate-45" style={{ background: g.color }} aria-hidden />
                        {g.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="text-[0.875rem] text-mist">
              Identity checked by BALTORO. You pay BALTORO, and the seller is paid only after you accept the stone.{' '}
              <Link href="/secure-deal" className="text-glacier underline-offset-4 hover:underline">
                How Secure Deal works
              </Link>
            </p>
          </aside>
        </div>

        <section aria-labelledby="stones" className="border-t border-hairline pt-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 id="stones" className="text-d3 text-ivory">
              Stones from {s.shopName}
            </h2>
            {stones.total > live.length + sold.length || live.length > 8 ? (
              <ButtonLink href={`/collection?seller=${s.slug}`} variant="secondary">
                Filter all {stones.total}
              </ButtonLink>
            ) : null}
          </div>
          {live.length ? (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {live.map((stone, i) => (
                <li key={stone.id}>
                  <StoneCard stone={stone} priority={i < 4} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-mist">No stones listed right now.</p>
          )}
        </section>

        {reviews.length ? (
          <section aria-labelledby="reviews" className="mt-16 border-t border-hairline pt-12">
            <h2 id="reviews" className="mb-6 text-d3 text-ivory">
              Reviews
            </h2>
            <div className="max-w-3xl">
              <ReviewList reviews={reviews} />
            </div>
          </section>
        ) : null}

        <p className="mt-16 text-[0.8125rem]">
          <Link href={`/account/report?kind=seller&target=${s.slug}`} className="text-mist underline-offset-4 hover:text-ivory hover:underline">
            Report this seller
          </Link>
        </p>
      </div>
    </div>
  )
}
