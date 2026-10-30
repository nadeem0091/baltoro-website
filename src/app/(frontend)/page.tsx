import Link from 'next/link'

import { GemArt } from '@/components/stone/GemArt'
import { StoneCard } from '@/components/stone/StoneCard'
import { ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { getStoneCards } from '@/lib/queries'
import { getPublicMarketplaceFacts, getSiteSettings } from '@/lib/settings'

export const revalidate = 300

export default async function HomePage() {
  const [settings, stones, facts] = await Promise.all([
    getSiteSettings(),
    getStoneCards({ limit: 8 }),
    getPublicMarketplaceFacts(),
  ])
  const headline = (settings.tagline ?? '').replace(/\.$/, '').split(/\s+(?=the\b)|\s+(?=meet\b)/)

  const steps = [
    {
      title: 'Pay BALTORO',
      body: 'You pay us, never the seller. The money stays with BALTORO until the deal is done.',
    },
    {
      title: 'The seller ships',
      body: 'Only after your payment is confirmed. By default the stone comes to BALTORO first, is checked against its listing, then travels on to you, insured.',
    },
    {
      title: 'You inspect',
      body: `You have ${facts.inspectionDays} days from delivery to examine the stone, or to have it tested by a lab. Accept it, or report a problem.`,
    },
    {
      title: 'The seller is paid',
      body: 'Only when you accept the stone, or when the inspection period ends without a report.',
    },
  ]

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="relative -mt-[var(--header-total)] overflow-hidden" style={{ ['--glow' as string]: '#7FCFD6' }}>
        <div aria-hidden className="spotlight absolute inset-0" />
        <div
          aria-hidden
          className="contours absolute inset-0 opacity-80 [mask-image:radial-gradient(ellipse_70%_70%_at_65%_45%,#000_20%,transparent_75%)]"
        />

        <div className="container-x relative grid min-h-[100svh] grid-cols-1 content-center gap-y-6 pt-[calc(var(--header-total)+2rem)] pb-14 lg:grid-cols-12 lg:pb-20">
          <div className="relative z-10 lg:col-span-7 lg:self-center">
            <h1 className="text-hero font-light tracking-[-0.015em] text-ivory">
              {headline.map((line, i) => (
                <span key={i} className="intro-line" style={{ ['--i' as string]: i }}>
                  <span>
                    {line}
                    {i === headline.length - 1 ? '.' : ''}
                  </span>
                </span>
              ))}
            </h1>
            <p
              className="intro-fade mt-8 max-w-[38ch] text-lede text-mist"
              style={{ ['--i' as string]: 3 }}
            >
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

          {/* Poster for the Living Gem (3D arrives in Phase 3) */}
          <div className="intro-settle pointer-events-none relative order-first mx-auto -mb-6 w-[min(62vw,300px)] lg:order-none lg:col-span-5 lg:mb-0 lg:w-full lg:max-w-[520px]">
            <GemArt
              form="faceted"
              shape="oval"
              color="#7FCFD6"
              seed="hero-aquamarine"
              label="An oval aquamarine in a single beam of light"
              className="h-auto w-full drop-shadow-[0_40px_80px_rgba(127,207,214,0.18)]"
            />
          </div>

          {settings.trustLine?.length ? (
            <ul className="intro-fade relative z-10 mt-6 grid grid-cols-2 border-t border-hairline lg:col-span-12 lg:mt-16 lg:grid-cols-4" style={{ ['--i' as string]: 5 }}>
              {settings.trustLine.map((item, i) => (
                <li
                  key={item.id ?? i}
                  className="flex items-center gap-3 border-hairline py-5 pe-4 text-[0.875rem] text-ivory/85 max-lg:[&:nth-child(odd)]:border-e max-lg:[&:nth-child(odd)]:pe-4 max-lg:[&:nth-child(even)]:ps-4 lg:border-e lg:px-6 lg:first:ps-0 lg:last:border-e-0"
                >
                  <span aria-hidden className="size-1.5 shrink-0 rotate-45 bg-gold" />
                  {item.text}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      {/* ── New arrivals ───────────────────────────────────────── */}
      {stones.length ? (
        <section className="container-x py-24 lg:py-36" aria-labelledby="new-arrivals">
          <div className="mb-12 flex items-end justify-between gap-6 lg:mb-16">
            <h2 id="new-arrivals" className="text-d2 text-ivory">
              New arrivals
            </h2>
            <Link
              href="/collection?sort=newest"
              className="group inline-flex items-center gap-3 pb-2 text-[0.75rem] tracking-[0.2em] text-ivory/85 uppercase hover:text-gold"
            >
              View the collection
              <Icon name="arrow" size={18} className="transition-transform duration-500 ease-gem group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-16">
            {stones.map((s) => (
              <StoneCard key={s.id} stone={s} />
            ))}
          </div>
        </section>
      ) : null}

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

      {/* ── Sell band ──────────────────────────────────────────── */}
      <section className="container-x py-24 lg:py-32" aria-labelledby="sell-band">
        <div className="grid items-end gap-10 border-y border-hairline py-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="sell-band" className="text-d2 text-ivory">
              Have stones to sell?
            </h2>
            <p className="mt-5 max-w-[48ch] text-lede text-mist">
              Open a seller account and reach buyers worldwide, or sell directly to BALTORO.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <ButtonLink href="/sell">Open a seller account</ButtonLink>
            <ButtonLink href="/sell#direct" variant="secondary">
              Sell to BALTORO
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
