import Image from 'next/image'
import Link from 'next/link'

import { OriginMap } from '@/components/brand/OriginMap'
import { JsonLd } from '@/components/seo/JsonLd'
import { NewsletterForm, SpectrumExplorer } from '@/components/home/HomeClient'
import { GemArt } from '@/components/stone/GemArt'
import type { GemArtShape } from '@/components/stone/gem-art'
import { StoneCard } from '@/components/stone/StoneCard'
import { HeroGem } from '@/components/three/HeroGem'
import { getServerSideURL } from '@/utilities/getURL'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Tag } from '@/components/ui/Tag'
import { getColorTree } from '@/lib/catalog/color-tree'
import { getStoneCards } from '@/lib/queries'
import {
  getFeaturedSellers,
  getGemTypeCounts,
  getJournalHighlights,
  getOriginMarkers,
  getSpectrumStones,
  getTestimonials,
} from '@/lib/home'
import { gemHref, sellerHref } from '@/lib/links'
import { getPublicMarketplaceFacts, getSiteSettings } from '@/lib/settings'
import type { Media } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'

export const revalidate = 300

const GEM_SHAPES: Record<string, GemArtShape> = {
  aquamarine: 'oval',
  tourmaline: 'emerald',
  topaz: 'pear',
  morganite: 'cushion',
  apatite: 'trillion',
  ruby: 'cushion',
  spinel: 'oval',
  sapphire: 'oval',
  emerald: 'emerald',
  garnet: 'round',
  peridot: 'marquise',
  amethyst: 'cushion',
  citrine: 'radiant',
  quartz: 'round',
}

function SectionHead({ id, title, link }: { id: string; title: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
      <h2 id={id} className="text-d2 text-ivory">
        {title}
      </h2>
      {link ? (
        <Link
          href={link.href}
          className="group inline-flex items-center gap-3 pb-2 text-[0.75rem] tracking-[0.2em] text-ivory/85 uppercase hover:text-gold"
        >
          {link.label}
          <Icon name="arrow" size={18} className="transition-transform duration-500 ease-gem group-hover:translate-x-1" />
        </Link>
      ) : null}
    </div>
  )
}

export default async function HomePage() {
  const [settings, settingsWithMedia, stones, facts, gems, spectrum, sellers, posts, testimonials, markers, colors] =
    await Promise.all([
      getSiteSettings(),
      getCachedGlobal('site-settings', 1)(),
      getStoneCards({ limit: 8 }),
      getPublicMarketplaceFacts(),
      getGemTypeCounts(),
      getSpectrumStones(),
      getFeaturedSellers(),
      getJournalHighlights(),
      getTestimonials(),
      getOriginMarkers(),
      getColorTree(),
    ])
  const headline = (settings.tagline ?? '').replace(/\.$/, '').split(/\s+(?=the\b)|\s+(?=meet\b)/)
  const heroVideo =
    settings.heroMode === 'video' && typeof settingsWithMedia.heroVideo === 'object'
      ? (settingsWithMedia.heroVideo as Media | null)
      : null

  const steps = [
    { title: 'Pay BALTORO', body: 'You pay us, never the seller. The money stays with BALTORO until the deal is done.' },
    {
      title: 'The seller ships',
      body: 'Only after your payment is confirmed. By default the stone comes to BALTORO first, is checked against its listing, then travels on to you, insured.',
    },
    {
      title: 'You inspect',
      body: `You have ${facts.inspectionDays} days from delivery to examine the stone, or to have it tested by a lab. Accept it, or report a problem.`,
    },
    { title: 'The seller is paid', body: 'Only when you accept the stone, or when the inspection period ends without a report.' },
  ]

  // A still of the 3D gem's first frame (scripts/capture-hero-poster.mjs), so the switch to live 3D is seamless
  const poster = (
    <Image
      src="/brand/hero-gem-poster.webp"
      alt="A brilliant-cut aquamarine in a single beam of light"
      fill
      priority
      quality={80}
      sizes="(min-width: 1024px) 40vw, 90vw"
      className="object-contain"
    />
  )

  const site = getServerSideURL()
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.brandName,
    description: settings.descriptor,
    slogan: settings.tagline,
    url: site,
    logo: `${site}/icon-512.png`,
    sameAs: (settings.socials ?? []).map((x) => x.url).filter(Boolean),
    ...(settings.email ? { email: settings.email } : {}),
  }

  return (
    <>
      <JsonLd data={organization} />
      {/* ── Hero: Living Gem or the owner's own video ─────────────── */}
      <section className="relative -mt-[var(--header-total)] overflow-hidden" style={{ ['--glow' as string]: '#7FCFD6' }}>
        {heroVideo?.url ? (
          <>
            <video
              className="absolute inset-0 h-full w-full object-cover"
              src={heroVideo.url.replace('/upload/', '/upload/q_auto,vc_auto/')}
              poster={heroVideo.url.replace('/upload/', '/upload/so_0,f_auto,q_auto,w_1600/').replace(/\.mp4$/i, '.jpg')}
              autoPlay
              muted
              loop
              playsInline
              aria-hidden
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/70 to-obsidian/10" />
          </>
        ) : (
          <>
            <div aria-hidden className="spotlight absolute inset-0" />
            <div
              aria-hidden
              className="contours absolute inset-0 opacity-80 [mask-image:radial-gradient(ellipse_70%_70%_at_65%_45%,#000_20%,transparent_75%)]"
            />
          </>
        )}

        <div className="container-x relative grid min-h-[100svh] grid-cols-1 content-center gap-y-6 pt-[calc(var(--header-total)+2rem)] pb-14 lg:grid-cols-12 lg:pb-20">
          <div className="relative z-10 lg:col-span-7 lg:self-center">
            <h1 className="text-hero font-light tracking-[-0.015em] text-ivory">
              {headline.map((line, i) => (
                <span key={i} className="intro-line" style={{ ['--i' as string]: i }}>
                  <span>
                    {line}
                    {i === headline.length - 1 ? '.' : ''}
                  </span>
                  {/* A real space, so the heading reads "Born where the mountains meet." (A4) */}
                  {i < headline.length - 1 ? ' ' : null}
                </span>
              ))}
            </h1>
            <p className="intro-fade mt-8 max-w-[38ch] text-lede text-mist" style={{ ['--i' as string]: 3 }}>
              {settings.heroIntro}
            </p>
            <div className="intro-fade mt-10 flex flex-wrap gap-3" style={{ ['--i' as string]: 4 }}>
              <ButtonLink href="/collection" size="lg">
                Explore the Collection
              </ButtonLink>
              <ButtonLink href="/sell" size="lg" variant="secondary">
                Start Selling
              </ButtonLink>
            </div>
          </div>

          {!heroVideo?.url ? (
            <div className="intro-settle relative order-first mx-auto -mb-6 w-[min(62vw,300px)] lg:order-none lg:col-span-5 lg:mb-0 lg:w-full lg:max-w-[520px]">
              <HeroGem poster={poster} />
            </div>
          ) : null}

          {settings.trustLine?.length ? (
            <ul
              className="intro-fade relative z-10 mt-6 grid grid-cols-2 border-t border-hairline lg:col-span-12 lg:mt-16 lg:grid-cols-4"
              style={{ ['--i' as string]: 5 }}
            >
              {settings.trustLine.map((item, i) => (
                <li
                  key={item.id ?? i}
                  className="flex items-center gap-3 border-hairline py-5 pe-4 text-[0.875rem] text-ivory/85 max-lg:[&:nth-child(even)]:ps-4 max-lg:[&:nth-child(odd)]:border-e max-lg:[&:nth-child(odd)]:pe-4 lg:border-e lg:px-6 lg:first:ps-0 lg:last:border-e-0"
                >
                  <span aria-hidden className="size-1.5 shrink-0 rotate-45 bg-gold" />
                  {item.text}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      {/* ── Shop by gem ─────────────────────────────────────────── */}
      {gems.length ? (
        <section className="py-24 lg:py-32" aria-labelledby="shop-by-gem">
          <div className="container-x">
            <SectionHead id="shop-by-gem" title="Shop by gem" link={{ href: '/collection', label: 'All stones' }} />
          </div>
          <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-ps-[var(--gutter)] px-[var(--gutter)] pb-4 lg:gap-6">
            {gems.map((g) => (
              <li key={g.slug} className="w-[44vw] max-w-[230px] shrink-0 snap-start">
                <Link href={gemHref(g.slug)} className="group block">
                  <div
                    className="facet-frame aspect-[3/4] overflow-hidden [--facet:16px] [--facet-fill:var(--basalt)]"
                    style={{ ['--glow' as string]: g.color }}
                  >
                    <div className="spotlight absolute inset-px" />
                    <GemArt
                      form="faceted"
                      shape={GEM_SHAPES[g.slug] ?? 'oval'}
                      color={g.color}
                      seed={`gem-${g.slug}`}
                      label={`${g.name}, illustration`}
                      className="relative h-full w-full transition-transform duration-700 ease-gem group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <span className="font-display text-[1.5rem] leading-none text-ivory group-hover:text-gold">{g.name}</span>
                    <span className="data text-[0.8125rem] text-mist">{g.count}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ── Color spectrum explorer ───────────────────────────────── */}
      <section className="container-x pb-24 lg:pb-32" aria-labelledby="by-color">
        <SectionHead id="by-color" title="Choose by color" />
        <SpectrumExplorer hues={colors.families.filter((c) => c.spectrum).map((c) => ({ value: c.slug, label: c.name, hex: c.hex }))} stones={spectrum} />
      </section>

      {/* ── New arrivals ───────────────────────────────────────── */}
      {stones.length ? (
        <section className="container-x border-t border-hairline py-24 lg:py-32" aria-labelledby="new-arrivals">
          <SectionHead
            id="new-arrivals"
            title="New arrivals"
            link={{ href: '/collection?sort=newest', label: 'View the collection' }}
          />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-16">
            {stones.map((s) => (
              <li key={s.id} className="min-w-0">
                <StoneCard stone={s} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ── From the Roof of the World ──────────────────────────── */}
      <section className="relative overflow-hidden border-t border-hairline" aria-labelledby="roof">
        <div className="container-x grid gap-14 py-24 lg:grid-cols-12 lg:items-center lg:py-36">
          <div className="lg:col-span-5">
            <h2 id="roof" className="text-d1 text-ivory">
              From the Roof of the World
            </h2>
            <p className="mt-8 max-w-[42ch] text-lede text-mist">
              Gilgit-Baltistan is where the Karakoram, the Himalaya and the Hindu Kush meet. Its pegmatites give
              aquamarine, tourmaline, topaz, morganite and apatite; Hunza gives ruby and spinel, found in marble.
            </p>
            <ButtonLink href="/our-story" variant="secondary" className="mt-10">
              Our Story
            </ButtonLink>
          </div>
          <div className="lg:col-span-7">
            <OriginMap markers={markers} />
            <Link href="/origins" className="mt-4 inline-block text-[0.875rem] text-glacier underline-offset-4 hover:underline">
              See every origin on the world map
            </Link>
          </div>
        </div>
      </section>

      {/* ── How Secure Deal works (ivory reading surface) ──────── */}
      <section className="surface-ivory relative overflow-hidden" aria-labelledby="secure-deal">
        <div aria-hidden className="absolute inset-0 bg-[url('/brand/contours-ink.svg')] bg-cover opacity-70" />
        <div className="container-x relative grid gap-14 py-24 lg:grid-cols-12 lg:py-36">
          <div className="lg:col-span-4">
            <h2 id="secure-deal" className="text-d2 text-ink">
              How Secure Deal works
            </h2>
            <p className="mt-6 max-w-[34ch] text-lede text-ink-soft">
              Pay BALTORO, not the seller. The seller is paid only after you accept the stone.
            </p>
            <Link
              href="/secure-deal"
              className="mt-8 inline-flex items-center gap-3 border-b border-gold-deep/40 pb-1 text-[0.75rem] font-medium tracking-[0.2em] text-gold-deep uppercase hover:border-gold-deep"
            >
              Buyer protection in detail
              <Icon name="arrow" size={16} />
            </Link>
          </div>
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-8">
            {steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[auto_1fr] gap-x-6 border-t border-ink/15 pt-6">
                <span aria-hidden className="font-display text-[4.5rem] leading-[0.8] font-light text-gold-deep">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-[1.75rem] leading-tight text-ink">{s.title}</h3>
                  <p className="mt-3 text-ink-soft">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Featured verified sellers (hidden until there are some) ── */}
      {sellers.length ? (
        <section className="container-x py-24 lg:py-32" aria-labelledby="sellers">
          <SectionHead id="sellers" title="Verified sellers" link={{ href: '/sellers', label: 'All sellers' }} />
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-3">
            {sellers.map((s) => (
              <li key={s.slug}>
                <Link href={sellerHref(s.slug)} className="group block h-full border border-hairline p-7 transition-colors hover:border-gold/50">
                  <div className="flex items-center gap-4">
                    <span className="grid size-12 place-items-center bg-basalt font-display text-[1.5rem] text-ivory">
                      {s.name[0]}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-[1.5rem] leading-tight text-ivory group-hover:text-gold">{s.name}</p>
                      {s.location ? <p className="text-[0.8125rem] text-mist">{s.location}</p> : null}
                    </div>
                    {s.isSample ? <Tag tone="quiet" className="ms-auto self-start">Sample</Tag> : null}
                  </div>
                  {s.tagline ? <p className="mt-5 text-[0.9375rem] text-mist">{s.tagline}</p> : null}
                  <p className="data mt-6 text-[0.8125rem] text-mist">
                    {s.count} {s.count === 1 ? 'stone' : 'stones'} on BALTORO
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ── Trade and Sell bands ───────────────────────────────── */}
      <section className="container-x pb-24 lg:pb-32" aria-label="Trade and selling">
        <div className="grid border-y border-hairline lg:grid-cols-2">
          <div className="grid content-between gap-10 py-14 lg:border-e lg:border-hairline lg:pe-14">
            <div>
              <h2 className="text-d3 text-ivory">For jewelers and dealers</h2>
              <p className="mt-5 max-w-[44ch] text-mist">
                Calibrated parcels, rough and specimens at trade prices, with first look at new arrivals.
              </p>
            </div>
            <div>
              <ButtonLink href="/trade" variant="secondary">
                Apply for a trade account
              </ButtonLink>
            </div>
          </div>
          <div className="grid content-between gap-10 border-t border-hairline py-14 lg:border-t-0 lg:ps-14">
            <div>
              <h2 className="text-d3 text-ivory">Have stones to sell?</h2>
              <p className="mt-5 max-w-[44ch] text-mist">
                Open a seller account and reach buyers worldwide, or sell directly to BALTORO.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/sell">Open a seller account</ButtonLink>
              <ButtonLink href="/sell#direct" variant="secondary">
                Sell to BALTORO
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* ── Journal highlights (hidden when empty) ─────────────── */}
      {posts.length ? (
        <section className="container-x pb-24 lg:pb-32" aria-labelledby="journal">
          <SectionHead id="journal" title="From the Gem Guide" link={{ href: '/gem-guide', label: 'Gem Guide' }} />
          <ul className="grid gap-10 md:grid-cols-3">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/journal/${p.slug}`} className="group block">
                  <p className="font-display text-[1.75rem] leading-tight text-ivory group-hover:text-gold">{p.title}</p>
                  {p.description ? <p className="mt-3 text-mist">{p.description}</p> : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ── Testimonials: real ones only, hidden when empty ─────── */}
      {testimonials.length ? (
        <section className="container-x pb-24 lg:pb-32" aria-labelledby="clients">
          <h2 id="clients" className="sr-only">
            What clients say
          </h2>
          <ul className="grid gap-12 md:grid-cols-2">
            {testimonials.map((t) => (
              <li key={t.id}>
                <figure>
                  <blockquote className="font-display text-[1.75rem] leading-snug font-light text-ivory">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 text-[0.875rem] text-mist">
                    {t.name}
                    {t.role ? `, ${t.role}` : ''}
                    {t.location ? ` · ${t.location}` : ''}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ── Newsletter ─────────────────────────────────────────── */}
      <section className="border-t border-hairline bg-basalt" aria-labelledby="first-look">
        <div className="container-x grid gap-10 py-20 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="lg:col-span-5">
            <h2 id="first-look" className="text-d2 text-ivory">
              New arrivals, first look
            </h2>
            <p className="mt-4 max-w-[40ch] text-mist">
              Hear about new stones before they appear in the collection.
              {settings.whatsappChannel ? (
                <>
                  {' '}
                  Or follow us on{' '}
                  <a href={settings.whatsappChannel} rel="noopener" className="text-glacier underline-offset-4 hover:underline">
                    our WhatsApp channel
                  </a>
                  .
                </>
              ) : null}
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  )
}
