import Link from 'next/link'

import { BaltoroStoneMark, BaltoroVerifiedMark, VerifiedSellerMark } from '@/components/brand/Marks'
import { Monogram } from '@/components/brand/Monogram'
import { toggleWishlist } from '@/app/(frontend)/actions/account'
import { addToCart } from '@/app/(frontend)/actions/buying'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Tag } from '@/components/ui/Tag'
import { Price } from '@/components/layout/SiteState'
import { formatMoney } from '@/domain/money'
import { formatCarats, formatDimensions, formatGrams } from '@/lib/format'
import { gemHref, originHref, sellerHref } from '@/lib/links'
import type { StoneDetailView } from '@/lib/views/stone-detail'
import { OriginPin } from '@/components/maps/OriginPin'
import { replyLabel } from '@/domain/response-time'

import { ShareButton } from './StoneClientBits'

const UNIT: Record<string, string> = { stone: '', carat: '/ ct', gram: '/ g', kg: '/ kg', lot: '/ lot' }

export function keySpecLine(s: StoneDetailView) {
  return [
    s.pieces && s.pieces > 1 ? `${s.pieces} pcs` : null,
    formatCarats(s.carats) ?? formatGrams(s.grams),
    s.pieces && s.pieces > 1 ? null : formatDimensions(s.dimensions, s.form === 'specimen' ? 'cm' : 'mm'),
    s.shapeName,
  ]
    .filter(Boolean)
    .join(' · ')
}

export function PriceBlock({ s, compact = false }: { s: StoneDetailView; compact?: boolean }) {
  if (!s.price) {
    return <p className={compact ? 'text-[0.9375rem] text-ivory' : 'text-d3 text-ivory'}>Price on request</p>
  }
  return (
    <div>
      <p className={compact ? 'data text-[1.0625rem] text-ivory' : 'data text-[1.75rem] leading-tight text-ivory'}>
        <Price minor={s.price.minor} currency={s.price.currency} unit={UNIT[s.price.unit] || undefined} />
        {s.compareAt && !compact ? (
          <s className="ms-3 text-[0.55em] text-mist-dim">{formatMoney(s.compareAt, s.price.currency)}</s>
        ) : null}
      </p>
      {!compact && s.perCarat && s.price.unit !== 'carat' ? (
        <p className="data mt-1 text-[0.8125rem] text-mist">
          <Price minor={s.perCarat} currency={s.price.currency} /> per carat
        </p>
      ) : null}
    </div>
  )
}

/** The actions a buyer can take, depending on status and seller (spec 7.2). */
export function Actions({ s, whatsapp, url, inspectionDays }: { s: StoneDetailView; whatsapp: string | null; url: string; inspectionDays: number }) {
  const ask = `/account/messages/new?stone=${s.sku}`
  const wa = whatsapp
    ? `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello BALTORO, I'm interested in ${s.title} (${s.sku}). ${url}`)}`
    : null
  const secondary =
    'inline-flex min-h-11 items-center gap-2.5 text-[0.875rem] text-ivory/90 underline-offset-4 hover:text-gold hover:underline'

  return (
    <div className="grid gap-5">
      <div id="primary-actions" className="grid gap-3">
        {s.status === 'live' ? (
          <>
            <form action={addToCart}>
              <input type="hidden" name="sku" value={s.sku} />
              <Button type="submit" size="lg" className="w-full">
                Buy with Secure Deal
              </Button>
            </form>
            {s.acceptOffers ? (
              <ButtonLink href={`/account/offers/new?stone=${s.sku}`} variant="secondary" size="lg" className="w-full">
                Make an offer
              </ButtonLink>
            ) : null}
            <AfterYouPay s={s} inspectionDays={inspectionDays} />
          </>
        ) : s.status === 'reserved' ? (
          <div className="border border-gold/40 px-5 py-4 text-[0.9375rem] text-ivory">
            Reserved while another buyer completes payment. It returns to the collection if the payment doesn’t arrive.
          </div>
        ) : (
          <>
            <div className="border border-hairline px-5 py-4 text-[0.9375rem] text-mist">
              This stone has sold. It stays here as part of our record.
            </div>
            <ButtonLink
              href={`/collection?gem=${s.gem.slug}${s.form ? `&form=${s.form}` : ''}`}
              size="lg"
              className="w-full"
            >
              Find me a similar stone
            </ButtonLink>
          </>
        )}
      </div>

      <ul className="grid gap-1 border-t border-hairline pt-4">
        <li>
          <Link href={ask} className={secondary}>
            <Icon name="message" size={18} /> {s.seller.isHouse ? 'Message BALTORO' : 'Message seller'}
          </Link>
        </li>
        {s.status !== 'sold' ? (
          <li>
            <Link href={`${ask}&topic=video`} className={secondary}>
              <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.25">
                <path d="M3.5 6.5h12v11h-12zM15.5 10.5l5-3v9l-5-3" strokeLinejoin="round" />
              </svg>
              Request a video
            </Link>
          </li>
        ) : null}
        {s.seller.isHouse && wa ? (
          <li>
            <a href={wa} rel="noopener" className={secondary}>
              <Icon name="whatsapp" size={18} /> Ask on WhatsApp
            </a>
          </li>
        ) : null}
        {s.certificate?.verifyUrl ? (
          <li>
            <a href={s.certificate.verifyUrl} rel="noopener" target="_blank" className={secondary}>
              <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.25">
                <path d="M6 3.5h9l3 3v14H6zM9 12.5l2.2 2.2L15.5 10" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              Verify certificate{s.certificate.lab ? ` on the ${s.certificate.lab} website` : ''}
              {s.certificate.reportNumber ? <span className="data text-[0.75rem] text-mist">{s.certificate.reportNumber}</span> : null}
            </a>
          </li>
        ) : null}
        {s.seller.isHouse && s.status !== 'sold' ? (
          <li>
            <Link href={`/private-viewing?stone=${s.sku}`} className={secondary}>
              <Icon name="globe" size={18} /> Book a private viewing
            </Link>
          </li>
        ) : null}
      </ul>

      <div className="flex items-center gap-6 border-t border-hairline pt-2">
        <form action={toggleWishlist}>
          <input type="hidden" name="sku" value={s.sku} />
          <input type="hidden" name="back" value={url.replace(/^https?:\/\/[^/]+/, '')} />
          <button type="submit" className="inline-flex h-11 items-center gap-2 text-[0.8125rem] text-mist hover:text-ivory">
            <Icon name="heart" size={20} /> Save
          </button>
        </form>
        <ShareButton title={s.title} />
      </div>

      <ProtectionNote s={s} inspectionDays={inspectionDays} />
    </div>
  )
}

/**
 * "What happens after I pay?" next to the buy button (E7): the Secure Deal steps for this
 * stone, closed by default. House stones ship from BALTORO; marketplace stones go through
 * BALTORO for inspection first (Route A), and the seller is paid only after acceptance.
 */
function AfterYouPay({ s, inspectionDays }: { s: StoneDetailView; inspectionDays: number }) {
  const steps = s.seller.isHouse
    ? [
        <>
          You pay BALTORO using a method on the{' '}
          <Link href="/how-to-pay" className="text-glacier underline-offset-4 hover:underline">
            How to pay
          </Link>{' '}
          page.
        </>,
        <>We confirm your payment and prepare the stone.</>,
        <>We ship it to you, insured.</>,
        <>You have {inspectionDays} days after delivery to accept it or report a problem.</>,
      ]
    : [
        <>
          You pay BALTORO, not the seller, using a method on the{' '}
          <Link href="/how-to-pay" className="text-glacier underline-offset-4 hover:underline">
            How to pay
          </Link>{' '}
          page.
        </>,
        <>We confirm your payment, and the seller sends the stone to BALTORO.</>,
        <>We inspect it against the listing and ship it to you, insured.</>,
        <>You have {inspectionDays} days after delivery to accept it. Only then is the seller paid.</>,
      ]
  return (
    <details className="group text-[0.875rem]">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-mist hover:text-ivory [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="text-gold transition-transform duration-500 ease-gem group-open:rotate-45">
          +
        </span>
        What happens after I pay?
      </summary>
      <ol className="mt-2 grid gap-3 border-s border-gold/30 ps-5">
        {steps.map((step, i) => (
          <li key={i} className="relative leading-relaxed text-ivory/90">
            <span aria-hidden className="absolute -start-[1.6rem] top-[0.45em] size-1.5 rotate-45 bg-gold" />
            {step}
          </li>
        ))}
      </ol>
    </details>
  )
}

export function ProtectionNote({ s, inspectionDays }: { s: StoneDetailView; inspectionDays: number }) {
  return (
    <div className="flex gap-4 bg-basalt p-5">
      <Monogram variant="mono" className="mt-0.5 size-6 shrink-0 text-gold" />
      <div className="text-[0.875rem] leading-relaxed">
        <p className="font-medium text-ivory">Secure Deal</p>
        <p className="mt-1 text-mist">
          {s.seller.isHouse
            ? `You buy directly from BALTORO, with a ${inspectionDays}-day inspection period after delivery.`
            : `Pay BALTORO, not the seller. The seller is paid only after you accept the stone. ${inspectionDays}-day inspection period after delivery.`}{' '}
          <Link href="/secure-deal" className="text-glacier underline-offset-4 hover:underline">
            How it works
          </Link>
        </p>
      </div>
    </div>
  )
}

export function Badges({ s }: { s: StoneDetailView }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tag tone="quiet">{s.nature === 'natural' ? 'Natural' : 'Lab-created'}</Tag>
      <Tag tone={s.treatment.isNone ? 'glacier' : 'quiet'}>{s.treatment.isNone ? 'Untreated' : s.treatment.name}</Tag>
      {s.certificate?.lab ? <Tag tone="quiet">{s.certificate.lab} report</Tag> : null}
      {s.baltoroVerified ? (
        <span className="inline-flex items-center gap-1.5 text-[0.75rem] tracking-[0.1em] text-gold uppercase">
          <BaltoroVerifiedMark className="size-5" /> BALTORO Verified
        </span>
      ) : null}
      {s.isSample ? <Tag tone="quiet">Sample</Tag> : null}
    </div>
  )
}

/** Gem Passport: a spec sheet styled like a gemological lab report (spec 4.5 #6). */
export function GemPassport({ s }: { s: StoneDetailView }) {
  const rows: [string, string | null][] = [
    ['Gem', s.gem.name],
    ['Variety', s.variety],
    ['Nature', s.nature === 'natural' ? 'Natural' : 'Lab-created'],
    ['Treatment', (s.treatment.isNone ? 'None detected or declared' : s.treatment.name) + (s.treatment.notes ? `. ${s.treatment.notes}` : '')],
    ['Form', s.form[0].toUpperCase() + s.form.slice(1)],
    ['Shape', s.shapeName],
    ['Weight', formatCarats(s.carats) ?? formatGrams(s.grams)],
    ['Pieces', s.pieces && s.pieces > 1 ? String(s.pieces) : null],
    ['Measurements', formatDimensions(s.dimensions, s.form === 'specimen' ? 'cm' : 'mm')],
    ['Size class', s.specimen?.sizeClass ?? null],
    ['On or with', s.specimen?.matrix ?? null],
    ['Associated minerals', s.specimen?.associated.length ? s.specimen.associated.join(', ') : null],
    ['Color', s.colorName ?? ([s.color.secondaryHue, s.color.family].filter(Boolean).join(' ') || null)],
    ['Shade', s.color.shade ? (s.color.shadeIsLabTerm ? `${s.color.shade}, per lab report` : s.color.shade) : null],
    ['Tone and saturation', [s.color.tone, s.color.saturation].filter(Boolean).join(', ') || null],
    ['Color distribution', s.color.distribution],
    [
      'Color change',
      s.color.colorChange
        ? [s.color.colorChange.daylight && `${s.color.colorChange.daylight} in daylight`, s.color.colorChange.incandescent && `${s.color.colorChange.incandescent} in incandescent light`]
            .filter(Boolean)
            .join(', ')
        : null,
    ],
    ['Optical effects', s.color.phenomena.length ? s.color.phenomena.join(', ') : null],
    ['Clarity', s.clarity],
    ['Transparency', s.transparency],
    ['Origin', s.origin ? [s.origin.name, s.origin.region, s.origin.country].filter(Boolean).join(', ') : 'Unknown'],
    ['Mine', s.mine],
    [
      'Certificate',
      s.certificate ? [s.certificate.lab, s.certificate.reportNumber].filter(Boolean).join(' · ') || null : 'None',
    ],
    ['Inspected by BALTORO', s.baltoroVerified ? (s.baltoroVerified.date ? new Date(s.baltoroVerified.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Yes') : null],
  ]
  const declared = !s.seller.isHouse && !s.baltoroVerified

  return (
    <section aria-labelledby="passport" className="surface-ivory facet-frame [--facet:26px] [--facet-border:transparent] [--facet-fill:var(--ivory)]">
      <div className="grid gap-8 p-6 sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-ink/20 pb-6">
          <div className="flex items-center gap-4">
            <Monogram className="size-10" />
            <div>
              <h2 id="passport" className="font-display text-[1.75rem] leading-none text-ink">
                Gem Passport
              </h2>
              <p className="label mt-2 text-ink-soft">BALTORO · Fine & Wholesale Gemstones</p>
            </div>
          </div>
          <dl className="data grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-[0.8125rem] text-ink">
            <dt className="text-ink-soft">No.</dt>
            <dd>{s.sku}</dd>
            <dt className="text-ink-soft">Issued</dt>
            <dd>{new Date(s.updatedAt).toISOString().slice(0, 10)}</dd>
          </dl>
        </header>

        <dl className="grid gap-x-10 sm:grid-cols-2">
          {rows
            .filter((r): r is [string, string] => Boolean(r[1]))
            .map(([k, v]) => (
              <div key={k} className="grid grid-cols-[minmax(6.5rem,9.5rem)_minmax(0,1fr)] gap-4 border-b border-ink/10 py-2.5 text-[0.875rem]">
                <dt className="text-ink-soft">{k}</dt>
                <dd className="data break-words text-ink">{v}</dd>
              </div>
            ))}
        </dl>

        {s.certificate?.verifyUrl || s.certificate?.pdfUrl ? (
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-[0.875rem]">
            {s.certificate.verifyUrl ? (
              <a href={s.certificate.verifyUrl} rel="noopener" target="_blank" className="text-gold-deep underline underline-offset-4">
                Check the report on the {s.certificate.lab ?? 'lab'} website
              </a>
            ) : null}
            {s.certificate.pdfUrl ? (
              <a href={s.certificate.pdfUrl} rel="noopener" target="_blank" className="text-gold-deep underline underline-offset-4">
                View certificate (PDF)
              </a>
            ) : null}
          </div>
        ) : null}

        <footer className="flex flex-wrap items-center justify-between gap-6 border-t border-ink/20 pt-6">
          <p className="max-w-[52ch] text-[0.8125rem] text-ink-soft">
            {declared
              ? 'Details declared by the seller. BALTORO checks stones against their listing when they pass through our hands.'
              : s.baltoroVerified
                ? 'Physically inspected by BALTORO against this listing.'
                : 'Details from BALTORO.'}
          </p>
          <ButtonLink href={`/passport/${s.sku}`} variant="ink" prefetch={false}>
            Download Passport (PDF)
          </ButtonLink>
        </footer>
      </div>
    </section>
  )
}

export function SoldByCard({ s }: { s: StoneDetailView }) {
  const seller = s.seller
  const location = [seller.city, seller.country].filter(Boolean).join(', ')
  const stats = [
    seller.ratingCount > 0 && seller.ratingAverage
      ? `${seller.ratingAverage.toFixed(1)} / 5 from ${seller.ratingCount} ${seller.ratingCount === 1 ? 'review' : 'reviews'}`
      : null,
    seller.completedSales > 0 ? `${seller.completedSales} completed ${seller.completedSales === 1 ? 'sale' : 'sales'}` : null,
    replyLabel(seller.responseHours),
  ].filter(Boolean)

  return (
    <section aria-labelledby="sold-by" className="border border-hairline p-6">
      <p className="label text-mist">Sold by</p>
      <div className="mt-4 flex items-center gap-4">
        <div className="grid size-12 shrink-0 place-items-center overflow-hidden bg-basalt">
          {seller.isHouse ? (
            <BaltoroStoneMark className="block size-7" />
          ) : seller.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={seller.logo.replace('/upload/', '/upload/f_auto,q_auto,c_fill,w_96,h_96/')} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="font-display text-[1.5rem] text-ivory">{seller.name[0]}</span>
          )}
        </div>
        <div className="min-w-0">
          <h2 id="sold-by" className="flex items-center gap-2 font-display text-[1.5rem] leading-tight text-ivory">
            <span className="truncate">{seller.name}</span>
            {!seller.isHouse && seller.verified ? <VerifiedSellerMark className="size-5 shrink-0" /> : null}
          </h2>
          <p className="text-[0.8125rem] text-mist">
            {seller.isHouse ? 'Gilgit-Baltistan, Pakistan' : location || seller.tagline}
          </p>
        </div>
      </div>
      {stats.length ? (
        <ul className="data mt-5 grid gap-1 text-[0.8125rem] text-mist">
          {stats.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      ) : null}
      {!seller.isHouse ? (
        <p className="mt-4 text-[0.8125rem] text-mist">
          {seller.verified ? 'Verified Seller: identity checked by BALTORO.' : null}
          {seller.level === 'new' ? ' New seller: stones pass through BALTORO for inspection.' : null}
        </p>
      ) : null}
      <Link
        href={seller.isHouse ? '/our-story' : sellerHref(seller.slug)}
        className="mt-5 inline-flex items-center gap-2 text-[0.75rem] font-medium tracking-[0.16em] text-ivory uppercase hover:text-gold"
      >
        {seller.isHouse ? 'About BALTORO' : 'Visit shop'} <Icon name="arrow" size={16} />
      </Link>
    </section>
  )
}

export function OriginBlock({ s }: { s: StoneDetailView }) {
  return (
    <section aria-labelledby="origin-and-gem" className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2">
      <div className="relative overflow-hidden border border-hairline p-6 sm:p-8">
        {s.origin?.point ? (
          <OriginPin lat={s.origin.point.lat} lng={s.origin.point.lng} label={s.origin.name} className="absolute inset-0 aspect-auto opacity-80" />
        ) : (
          <div aria-hidden className="contours absolute inset-0 opacity-90" />
        )}
        {!s.origin?.point && s.origin?.map ? (
          <span
            aria-hidden
            className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-gold shadow-[0_0_24px_8px_rgba(198,161,91,0.35)]"
            style={{ left: `${s.origin.map.x}%`, top: `${s.origin.map.y}%` }}
          />
        ) : null}
        <div className="relative">
          <p className="label text-mist">Origin</p>
          <h2 id="origin-and-gem" className="mt-3 text-d3 text-ivory">
            {s.origin ? s.origin.name : 'Origin unknown'}
          </h2>
          <p className="mt-3 max-w-[40ch] text-[0.9375rem] text-mist">
            {s.origin
              ? s.origin.story || [s.origin.region, s.origin.country].filter(Boolean).join(', ')
              : 'The seller has not declared an origin. We never guess one.'}
          </p>
          {s.origin?.slug ? (
            <Link href={originHref(s.origin.slug)} className="mt-6 inline-block text-[0.875rem] text-glacier underline-offset-4 hover:underline">
              More stones from {s.origin.name}
            </Link>
          ) : null}
        </div>
      </div>
      <div className="p-2 sm:p-4">
        <p className="label text-mist">About {s.gem.name.toLowerCase()}</p>
        <p className="mt-3 max-w-[52ch] text-ivory">
          {s.gem.summary ?? `${s.gem.name} at BALTORO: every stone with its treatment disclosed.`}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-4 text-[0.875rem]">
          {s.gem.mohs ? (
            <div>
              <dt className="text-mist">Hardness</dt>
              <dd className="data text-ivory">{s.gem.mohs} Mohs</dd>
            </div>
          ) : null}
          {s.gem.birthstone ? (
            <div>
              <dt className="text-mist">Birthstone</dt>
              <dd className="data text-ivory">{s.gem.birthstone}</dd>
            </div>
          ) : null}
        </dl>
        {!s.treatment.isNone && s.treatment.explanation ? (
          <p className="mt-6 max-w-[52ch] text-[0.875rem] text-mist">
            <span className="text-ivory">{s.treatment.name}:</span> {s.treatment.explanation}
          </p>
        ) : null}
        <Link href={gemHref(s.gem.slug)} className="mt-6 inline-block text-[0.875rem] text-glacier underline-offset-4 hover:underline">
          All {s.gem.name.toLowerCase()}
        </Link>
      </div>
    </section>
  )
}
