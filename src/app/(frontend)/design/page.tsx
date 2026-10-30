import type { Metadata } from 'next'
import Image from 'next/image'

import { BaltoroStoneMark, BaltoroVerifiedMark, VerifiedSellerMark } from '@/components/brand/Marks'
import { Monogram } from '@/components/brand/Monogram'
import { UrduSignature, Wordmark } from '@/components/brand/Wordmark'
import { GemArt } from '@/components/stone/GemArt'
import type { GemArtShape } from '@/components/stone/gem-art'
import type { StoneForm } from '@/components/stone/gem-art-options'
import { StoneCard } from '@/components/stone/StoneCard'
import { Button } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { getStoneCards } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Design system',
  robots: { index: false, follow: false },
}

const TOKENS = [
  ['obsidian', '#0A0A0C', 'Page background'],
  ['basalt', '#121216', 'Raised surfaces'],
  ['graphite', '#1D1D22', 'Cards, borders'],
  ['ivory', '#F3EEE5', 'Text on dark, reading surface'],
  ['mist', '#A9A9B4', 'Secondary text'],
  ['gold', '#C6A15B', 'Accent, sparingly'],
  ['gold-deep', '#7A5C26', 'Gold on ivory'],
  ['glacier', '#9FD8DF', 'Links, Verified Seller'],
] as const

const GEMS = [
  ['ruby', '#9B1B30'],
  ['sapphire', '#1F4FA3'],
  ['emerald', '#0F7A4F'],
  ['aquamarine', '#7FCFD6'],
  ['pink tourmaline', '#D9548A'],
  ['peridot', '#9DBA3A'],
  ['spinel', '#C2335A'],
  ['imperial topaz', '#D98A3D'],
  ['amethyst', '#6E3FA3'],
  ['citrine', '#E3A428'],
  ['garnet', '#7A1E2B'],
] as const

const ART: [StoneForm, GemArtShape | null, string, string][] = [
  ['faceted', 'round', '#9B1B30', 'Round'],
  ['faceted', 'oval', '#7FCFD6', 'Oval'],
  ['faceted', 'cushion', '#D9548A', 'Cushion'],
  ['faceted', 'emerald', '#0F7A4F', 'Emerald cut'],
  ['faceted', 'pear', '#1F4FA3', 'Pear'],
  ['faceted', 'marquise', '#E3A428', 'Marquise'],
  ['faceted', 'heart', '#C2335A', 'Heart'],
  ['faceted', 'trillion', '#9DBA3A', 'Trillion'],
  ['faceted', 'asscher', '#6E3FA3', 'Asscher'],
  ['faceted', 'baguette', '#D98A3D', 'Baguette'],
  ['faceted', 'radiant', '#7A1E2B', 'Radiant'],
  ['faceted', 'square', '#E3A428', 'Square'],
  ['cabochon', null, '#1F4FA3', 'Cabochon'],
  ['rough', null, '#7FCFD6', 'Rough'],
  ['specimen', null, '#7FCFD6', 'Specimen'],
  ['parcel', null, '#D9548A', 'Parcel'],
  ['bead', null, '#0F7A4F', 'Beads'],
  ['carving', null, '#0F7A4F', 'Carving'],
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-hairline py-16">
      <h2 className="mb-10 text-d3 text-ivory">{title}</h2>
      {children}
    </section>
  )
}

export default async function DesignPage() {
  const stones = await getStoneCards({ limit: 24, includeSold: true })

  return (
    <div className="container-x pt-16 pb-24">
      <h1 className="text-d1 text-ivory">Design system</h1>
      <p className="mt-5 max-w-[56ch] text-lede text-mist">
        The Vault in the Mountain: the building blocks of every BALTORO page. This page is not indexed by search
        engines.
      </p>

      <Section title="Brand">
        <div className="grid items-center gap-12 md:grid-cols-3">
          <div className="facet-frame grid aspect-square place-items-center [--facet:22px] [--facet-fill:var(--basalt)]">
            <Monogram className="size-32" />
          </div>
          <div className="grid gap-8">
            <Wordmark className="h-7 w-auto max-w-full text-ivory" />
            <Wordmark className="h-4 w-auto text-gold" />
            <div className="flex items-end gap-6">
              <Monogram className="size-4" />
              <Monogram className="size-6" />
              <Monogram className="size-10" />
              <Image src="/favicon.svg" alt="Favicon" width={32} height={32} unoptimized />
            </div>
          </div>
          <div className="grid gap-4">
            <UrduSignature className="h-16 w-auto text-gold" />
            <p className="text-small text-mist">Urdu signature, used sparingly: footer, Our Story, loading.</p>
          </div>
        </div>
      </Section>

      <Section title="Color">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {TOKENS.map(([name, hex, use]) => (
            <li key={name} className="facet-frame [--facet:14px] [--facet-fill:var(--basalt)]">
              <div className="h-24" style={{ background: hex }} />
              <div className="p-4">
                <p className="text-ivory">{name}</p>
                <p className="data text-[0.8125rem] text-mist">{hex}</p>
                <p className="mt-1 text-[0.8125rem] text-mist">{use}</p>
              </div>
            </li>
          ))}
        </ul>
        <ul className="mt-8 flex flex-wrap gap-3" aria-label="Gem colors">
          {GEMS.map(([name, hex]) => (
            <li key={name} className="flex items-center gap-2 text-[0.8125rem] text-mist">
              <span className="size-4 rotate-45" style={{ background: hex }} />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type">
        <div className="grid gap-8">
          <p className="text-hero font-light text-ivory">Aquamarine</p>
          <p className="text-d1 text-ivory">From the roof of the world</p>
          <p className="text-d2 text-ivory">Shigar Valley pegmatites</p>
          <p className="text-d3 text-ivory">Every treatment disclosed</p>
          <p className="max-w-[60ch] text-lede text-mist">
            Lede. Gilgit-Baltistan is where the Karakoram, Himalaya and Hindu Kush ranges meet.
          </p>
          <p className="max-w-[68ch] text-ivory">
            Body. Its pegmatites, in the Shigar Valley and around Skardu, Haramosh, Braldu and Nagar, produce
            aquamarine, tourmaline, topaz, morganite, apatite and museum-grade mineral specimens.
          </p>
          <p className="label text-gold">Label · small caps</p>
          <p className="data text-ivory">4.21 ct · 11.2 × 9.1 mm · BAL-AQ-00012 · $1,850 · $439 / ct</p>
        </div>
      </Section>

      <Section title="Controls">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Buy with Secure Deal</Button>
          <Button variant="secondary">Make an offer</Button>
          <Button variant="ghost">Message seller</Button>
          <Button size="lg">Explore the Collection</Button>
          <Button disabled>Unavailable</Button>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Tag tone="glacier">Untreated</Tag>
          <Tag>Heated</Tag>
          <Tag tone="gold">Reserved</Tag>
          <Tag tone="solid">Sold</Tag>
          <Tag tone="gold">Lab-created</Tag>
        </div>
        <div className="surface-ivory mt-10 flex flex-wrap items-center gap-4 p-8">
          <Button variant="ink">On ivory</Button>
          <span className="text-gold-deep">Gold-deep text on ivory</span>
        </div>
      </Section>

      <Section title="Trust marks">
        <ul className="flex flex-wrap gap-10 text-ivory">
          <li className="flex items-center gap-3">
            <VerifiedSellerMark className="size-7" /> Verified Seller
          </li>
          <li className="flex items-center gap-3">
            <BaltoroStoneMark className="block size-7" /> BALTORO stone
          </li>
          <li className="flex items-center gap-3">
            <BaltoroVerifiedMark className="size-7" /> BALTORO Verified
          </li>
        </ul>
      </Section>

      <Section title="Placeholder art">
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-6">
          {ART.map(([form, shape, color, label]) => (
            <li key={label} className="facet-frame [--facet:14px] [--facet-fill:var(--basalt)]">
              <GemArt form={form} shape={shape} color={color} seed={label} label={label} className="w-full" />
              <p className="px-3 pb-3 text-[0.8125rem] text-mist">{label}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={`Sample stones (${stones.length})`}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
          {stones.map((s) => (
            <StoneCard key={s.id} stone={s} />
          ))}
        </div>
      </Section>
    </div>
  )
}
