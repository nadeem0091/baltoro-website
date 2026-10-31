import configPromise from '@payload-config'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { addToCart } from '@/app/(frontend)/actions/buying'
import { addToQuoteList } from '@/app/(frontend)/actions/trade'
import { GemArt } from '@/components/stone/GemArt'
import { Button } from '@/components/ui/Button'
import { formatMoney } from '@/domain/money'
import { formatCarats, formatDimensions, formatGrams } from '@/lib/format'
import { stoneHref } from '@/lib/links'
import { currentUser } from '@/lib/security'
import { tradeContext, tradeStone } from '@/lib/trade/catalog'

export const metadata: Metadata = { title: 'Trade price', robots: { index: false, follow: false } }

const UNIT: Record<string, string> = { stone: '', carat: ' per ct', gram: ' per g', kg: ' per kg', lot: ' per lot' }

export default async function TradeStonePage({ params }: { params: Promise<{ sku: string }> }) {
  const { sku } = await params
  if (!/^[A-Z0-9-]{3,40}$/i.test(sku)) notFound()
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const ctx = (await tradeContext(payload, user))!
  const s = await tradeStone(payload, user, ctx, sku)
  if (!s) notFound()

  const specs = [
    ['Weight', s.carats ? formatCarats(s.carats) : s.grams ? formatGrams(s.grams) : null],
    ['Pieces', s.pieces ? String(s.pieces) : null],
    ['Size', formatDimensions(s.dimensions) || null],
    ['Shape', s.shapeName],
    ['Color', s.colorName],
    ['Treatment', s.treatment.isNone ? 'None' : s.treatment.name],
    ['Origin', s.origin ?? 'Unknown'],
    ['Nature', s.nature === 'natural' ? 'Natural' : 'Lab-created'],
    ['Seller', s.seller.isHouse ? 'BALTORO' : s.seller.name],
    ['MOQ', s.moq ? String(s.moq) : null],
  ].filter((r): r is [string, string] => Boolean(r[1]))

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-6">
        <div className="relative aspect-[4/5] overflow-hidden bg-basalt">
          {s.images[0] ? (
            <Image src={s.images[0].url} alt={s.images[0].alt} fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          ) : (
            <GemArt form={s.form} shape={s.art.shape} color={s.art.color} seed={s.sku} label={s.title} className="h-full w-full" />
          )}
        </div>
        {s.images.length > 1 ? (
          <ul className="mt-3 grid grid-cols-5 gap-2">
            {s.images.slice(1, 6).map((m) => (
              <li key={m.url} className="relative aspect-square overflow-hidden bg-basalt">
                <Image src={m.url} alt={m.alt} fill sizes="120px" className="object-cover" />
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="grid content-start gap-8 lg:col-span-6">
        <div>
          <p className="data text-[0.8125rem] text-mist">
            {s.sku}
            {s.tradeOnly ? <span className="label ms-3 text-gold">Trade only</span> : null}
          </p>
          <h1 className="mt-3 text-d2 text-ivory">{s.title}</h1>
          {s.description ? <p className="mt-4 max-w-[56ch] text-mist">{s.description}</p> : null}
        </div>

        <dl className="grid grid-cols-2 gap-6 border-y border-hairline py-6">
          <div>
            <dt className="text-[0.8125rem] text-mist">Listed price</dt>
            <dd className="data mt-1 text-ivory">{s.price ? `${formatMoney(s.price.minor, s.price.currency)}${UNIT[s.price.unit] ?? ''}` : 'On request'}</dd>
          </div>
          <div>
            <dt className="text-[0.8125rem] text-gold">Your trade price ({ctx.tier.name})</dt>
            <dd className="data mt-1 text-[1.5rem] text-gold">
              {s.trade ? `${formatMoney(s.trade.minor, s.trade.currency)}${UNIT[s.trade.unit] ?? ''}` : <span className="text-[1rem] text-mist">By quote</span>}
            </dd>
          </div>
        </dl>

        {s.status === 'live' ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {s.trade || s.price ? (
              <form action={addToCart}>
                <input type="hidden" name="sku" value={s.sku} />
                <Button type="submit" className="w-full">
                  {s.trade ? 'Buy at trade price' : 'Buy at listed price'}
                </Button>
              </form>
            ) : null}
            <form action={addToQuoteList}>
              <input type="hidden" name="sku" value={s.sku} />
              <Button type="submit" variant="secondary" className="w-full">
                Add to quote list
              </Button>
            </form>
          </div>
        ) : (
          <p className="text-mist">{s.status === 'reserved' ? 'Reserved while another buyer completes payment.' : 'Sold.'}</p>
        )}
        <p className="text-[0.875rem] text-mist">Paid through Secure Deal: you pay BALTORO, inspect the stone, and only then is the seller paid.</p>

        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-8 gap-y-3 text-[0.9375rem]">
          {specs.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-mist">{k}</dt>
              <dd className={['Weight', 'Pieces', 'Size', 'MOQ'].includes(k) ? 'data text-ivory' : 'text-ivory'}>{v}</dd>
            </div>
          ))}
        </dl>
        {s.treatmentNotes ? <p className="text-[0.875rem] text-mist">Treatment notes: {s.treatmentNotes}</p> : null}
        {!s.tradeOnly ? (
          <Link href={stoneHref(s)} className="text-[0.9375rem] text-glacier underline-offset-4 hover:underline">
            Full stone page with video, Gem Passport and true size
          </Link>
        ) : null}
      </div>
    </div>
  )
}
