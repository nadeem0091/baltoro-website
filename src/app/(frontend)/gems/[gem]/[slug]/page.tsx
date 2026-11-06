import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'

import { MediaStage } from '@/components/stone/MediaStage'
import { ShippingEstimate } from '@/components/stone/ShippingEstimate'
import { StoneCard } from '@/components/stone/StoneCard'
import { MobileActionBar, RecentlyViewed } from '@/components/stone/StoneClientBits'
import {
  Actions,
  Badges,
  GemPassport,
  keySpecLine,
  OriginBlock,
  PriceBlock,
  SoldByCard,
} from '@/components/stone/StonePageParts'
import { addToCart } from '@/app/(frontend)/actions/buying'
import { Button, ButtonLink } from '@/components/ui/Button'
import { getStoneBySlug, getStoneNeighbours } from '@/lib/catalog/stone'
import { gemHref, stoneHref } from '@/lib/links'
import { getPublicMarketplaceFacts, getSiteSettings } from '@/lib/settings'
import type { StoneDetailView } from '@/lib/views/stone-detail'
import { getServerSideURL } from '@/utilities/getURL'

type Props = { params: Promise<{ gem: string; slug: string }> }

export const revalidate = 600

// No stone pages are built ahead: each is built on its first visit, then served from the
// cache (CDN) and refreshed when the stone changes (Update 02+03 A1)
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const s = await getStoneBySlug(slug)
  if (!s) return {}
  const specs = keySpecLine(s)
  return {
    title: s.title,
    description: [specs, s.treatment.isNone ? 'Untreated' : s.treatment.name, s.origin?.name, s.shortDescription]
      .filter(Boolean)
      .join('. '),
    alternates: { canonical: stoneHref(s) },
  }
}

function jsonLd(s: StoneDetailView, siteUrl: string) {
  const url = siteUrl + stoneHref(s)
  const availability =
    s.status === 'live'
      ? 'https://schema.org/InStock'
      : s.status === 'reserved'
        ? 'https://schema.org/LimitedAvailability'
        : 'https://schema.org/SoldOut'
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: s.title,
      sku: s.sku,
      url,
      category: s.gem.name,
      description: s.shortDescription ?? keySpecLine(s),
      image: s.media.filter((m) => m.kind === 'image').map((m) => m.url),
      brand: { '@type': 'Brand', name: s.seller.name },
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Treatment', value: s.treatment.isNone ? 'None' : s.treatment.name },
        { '@type': 'PropertyValue', name: 'Nature', value: s.nature },
        ...(s.carats ? [{ '@type': 'PropertyValue', name: 'Carat weight', value: s.carats }] : []),
        ...(s.origin ? [{ '@type': 'PropertyValue', name: 'Origin', value: s.origin.name }] : []),
      ],
      ...(s.price
        ? {
            offers: {
              '@type': 'Offer',
              url,
              price: (s.price.minor / 100).toFixed(2),
              priceCurrency: s.price.currency,
              availability,
              itemCondition: 'https://schema.org/NewCondition',
            },
          }
        : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Collection', item: `${siteUrl}/collection` },
        { '@type': 'ListItem', position: 2, name: s.gem.name, item: siteUrl + gemHref(s.gem.slug) },
        { '@type': 'ListItem', position: 3, name: s.title, item: url },
      ],
    },
  ]
}

export default async function StonePage({ params }: Props) {
  const { gem, slug } = await params
  const s = await getStoneBySlug(slug)
  if (!s) notFound()
  if (s.gem.urlSlug !== gem) permanentRedirect(stoneHref(s))

  const [settings, facts, neighbours] = await Promise.all([
    getSiteSettings(),
    getPublicMarketplaceFacts(),
    getStoneNeighbours({ id: s.id, sellerSlug: s.seller.slug, gemSlug: s.gem.slug }),
  ])
  const siteUrl = getServerSideURL()
  const specs = keySpecLine(s)

  return (
    <>
      <script
        type="application/ld+json"
        // JSON-LD built only from the public safe view (no private fields)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(s, siteUrl)).replace(/</g, '\\u003c') }}
      />

      <div className="container-x pt-6 pb-28 lg:pt-10 lg:pb-24">
        <nav aria-label="Breadcrumb" className="mb-6 text-[0.8125rem] text-mist">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/collection" className="hover:text-ivory">
                Collection
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={gemHref(s.gem.slug)} className="hover:text-ivory">
                {s.gem.name}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="data text-ivory/80">
              {s.sku}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <MediaStage
              media={s.media}
              title={s.title}
              sku={s.sku}
              form={s.form}
              art={s.art}
              dimensions={s.dimensions ? { length: s.dimensions.length, width: s.dimensions.width } : null}
            />
          </div>

          <aside className="lg:col-span-5" aria-label="Stone details and actions">
            <div className="grid gap-7 lg:sticky lg:top-[calc(var(--bar-h)+var(--nav-h)+1.5rem)]">
              <div className="grid gap-4">
                <h1 className="text-d2 text-ivory">{s.title}</h1>
                {specs ? <p className="data text-[0.9375rem] text-mist">{specs}</p> : null}
                <p className="text-[0.9375rem] text-mist">
                  {s.origin ? `${s.origin.name}${s.origin.country ? `, ${s.origin.country}` : ''}` : 'Origin unknown'}
                  {s.colorName ? ` · ${s.colorName}` : ''}
                </p>
                <Badges s={s} />
              </div>
              <div className="grid gap-3">
                <PriceBlock s={s} />
                {/* BALTORO ships house stones and Route A sales; a trusted seller ships Route B itself */}
                {s.seller.isHouse || !facts.allowRouteB || s.seller.level !== 'trusted' ? (
                  <ShippingEstimate rows={facts.shipping} valueUsd={s.status === 'sold' ? null : s.valueUsd} />
                ) : null}
              </div>
              {s.shortDescription ? <p className="max-w-[48ch] text-ivory/90">{s.shortDescription}</p> : null}
              <Actions s={s} whatsapp={settings.whatsapp ?? null} url={siteUrl + stoneHref(s)} inspectionDays={facts.inspectionDays} />
            </div>
          </aside>
        </div>

        <div className="mt-20 grid grid-cols-[minmax(0,1fr)] gap-16 lg:mt-28 lg:gap-24">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-8">
              <GemPassport s={s} />
            </div>
            <div className="lg:col-span-4">
              <SoldByCard s={s} />
              <p className="mt-6 text-[0.8125rem] text-mist">
                Something wrong with this listing?{' '}
                <Link href={`/account/report?kind=stone&target=${s.sku}`} className="text-glacier underline-offset-4 hover:underline">
                  Report it
                </Link>
              </p>
            </div>
          </div>

          <OriginBlock s={s} />

          {neighbours.fromSeller.length && !s.seller.isHouse ? (
            <section aria-labelledby="more-from-seller" className="border-t border-hairline pt-12">
              <div className="mb-10 flex items-end justify-between gap-6">
                <h2 id="more-from-seller" className="text-d3 text-ivory">
                  More from {s.seller.name}
                </h2>
              </div>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
                {neighbours.fromSeller.map((n) => (
                  <li key={n.id} className="min-w-0">
                    <StoneCard stone={n} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {(s.seller.isHouse ? [...neighbours.fromSeller, ...neighbours.related] : neighbours.related).length ? (
            <section aria-labelledby="related" className="border-t border-hairline pt-12">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
                <h2 id="related" className="text-d3 text-ivory">
                  More {s.gem.name.toLowerCase()}
                </h2>
                <ButtonLink href={gemHref(s.gem.slug)} variant="ghost" className="px-0">
                  View all
                </ButtonLink>
              </div>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
                {(s.seller.isHouse ? [...neighbours.fromSeller, ...neighbours.related] : neighbours.related)
                  .filter((n, i, all) => all.findIndex((x) => x.id === n.id) === i)
                  .slice(0, 4)
                  .map((n) => (
                    <li key={n.id} className="min-w-0">
                      <StoneCard stone={n} />
                    </li>
                  ))}
              </ul>
            </section>
          ) : null}

          <RecentlyViewed slug={s.slug} />
        </div>
      </div>

      <MobileActionBar watchId="primary-actions">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-[0.8125rem] text-mist">{s.title}</p>
            <PriceBlock s={s} compact />
          </div>
          {s.status === 'live' ? (
            <form action={addToCart} className="shrink-0">
              <input type="hidden" name="sku" value={s.sku} />
              <Button type="submit" className="px-5">
                Buy
              </Button>
            </form>
          ) : s.status === 'sold' ? (
            <ButtonLink href={`/collection?gem=${s.gem.slug}`} variant="secondary" className="shrink-0 px-4">
              Similar stones
            </ButtonLink>
          ) : (
            <span className="label shrink-0 text-gold">Reserved</span>
          )}
        </div>
      </MobileActionBar>
    </>
  )
}
