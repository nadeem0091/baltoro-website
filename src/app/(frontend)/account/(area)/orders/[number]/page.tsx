import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { DealButtons, PaymentProofForm } from '@/components/account/AccountForms'
import { ReviewForm } from '@/components/marketplace/MarketForms'
import { StepTracker } from '@/components/account/OrderParts'
import { statusText, type DealState } from '@/domain/deal'
import { formatMoney } from '@/domain/money'
import { myOrder } from '@/lib/account'
import { myReviewState } from '@/lib/marketplace/views'
import { countryName } from '@/lib/countries'
import { currentUser } from '@/lib/security'
import { getSiteSettings } from '@/lib/settings'
import type { SellerProfile } from '@/payload-types'

export const metadata: Metadata = { title: 'Order', robots: { index: false } }

type Props = { params: Promise<{ number: string }>; searchParams: Promise<{ placed?: string }> }

const date = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : ''

export default async function OrderPage({ params, searchParams }: Props) {
  const user = (await currentUser())!
  const { number } = await params
  const { placed } = await searchParams
  const found = await myOrder(user, decodeURIComponent(number))
  if (!found) notFound()
  const { order, deals } = found
  const settings = await getSiteSettings()
  const reviewed = await myReviewState(await getPayload({ config: configPromise }), user, deals.map((d) => d.id))
  const status = order.status as DealState
  const money = (n?: number | null) => formatMoney(n ?? 0, order.currency)
  const a = order.shippingAddress

  return (
    <div className="grid gap-12">
      {placed ? (
        <p role="status" className="border border-gold/40 bg-basalt p-5 text-ivory">
          Thank you. Your order is placed and the stones are reserved for you.
        </p>
      ) : null}

      <header className="grid gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-d3 text-ivory">
            Order <span className="data">{order.orderNumber}</span>
          </h1>
          <p className="text-[0.9375rem] text-mist">{statusText(status)}</p>
        </div>
        <StepTracker state={status} />
      </header>

      {/* Payment */}
      {status === 'awaiting_quote' ? (
        <section className="border border-hairline p-6 sm:p-8">
          <h2 className="font-display text-[1.75rem] text-ivory">Waiting for your shipping quote</h2>
          <p className="mt-3 max-w-[56ch] text-mist">
            We are working out insured shipping to {countryName(a?.country)}. We will email you the total, usually within one
            working day. The stones stay reserved for you.
          </p>
        </section>
      ) : null}

      {status === 'awaiting_payment' ? (
        <section className="grid gap-8 border border-gold/40 p-6 sm:p-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[1.75rem] text-ivory">Pay BALTORO</h2>
            <p className="data mt-3 text-[1.5rem] text-ivory">{money(order.total)}</p>
            <p className="mt-2 text-[0.9375rem] text-mist">
              Use <span className="data text-ivory">{order.orderNumber}</span> as the payment reference.
              {order.reservedUntil ? ` Reserved for you until ${date(order.reservedUntil)}.` : ''}
            </p>
            <div className="mt-6 text-[0.9375rem] whitespace-pre-line text-ivory/90">
              {settings.paymentMethods || 'Payment details will appear here. [OWNER: add your bank, Payoneer and other details in Site Settings → Buying.]'}
            </div>
            <Link href="/how-to-pay" className="mt-4 inline-block text-[0.875rem] text-glacier underline-offset-4 hover:underline">
              How to pay
            </Link>
          </div>
          <div className="grid content-start gap-6">
            <h3 className="label text-mist">After you have paid</h3>
            <PaymentProofForm orderNumber={order.orderNumber!} />
            <div className="border-t border-hairline pt-5">
              <DealButtons orderNumber={order.orderNumber!} dealId={0} mode="cancel" />
            </div>
          </div>
        </section>
      ) : null}

      {status === 'payment_review' ? (
        <section className="border border-hairline p-6 sm:p-8">
          <h2 className="font-display text-[1.75rem] text-ivory">Checking your payment</h2>
          <p className="mt-3 max-w-[56ch] text-mist">
            Thank you for the proof. International transfers can take a few days to arrive. We will email you as soon as it is
            confirmed, and only then is the stone shipped.
          </p>
        </section>
      ) : null}

      {/* Deals: one per seller */}
      <section className="grid gap-8" aria-label="Stones in this order">
        {deals.map((d) => {
          const seller = d.seller as SellerProfile
          const ds = d.status as DealState
          return (
            <article key={d.id} className="grid gap-6 border border-hairline p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="text-[0.9375rem] text-mist">
                  {seller?.isHouse ? 'From BALTORO' : `From ${seller?.shopName}`} · {statusText(ds)}
                </p>
                <p className="data text-[0.8125rem] text-mist-dim">{d.dealNumber}</p>
              </div>
              <ul className="grid gap-3">
                {(d.items ?? []).map((i) => (
                  <li key={i.id ?? i.sku} className="flex flex-wrap items-baseline justify-between gap-3 border-b border-hairline pb-3">
                    <span className="text-ivory">
                      {i.title} <span className="data text-[0.8125rem] text-mist">{i.sku}</span>
                    </span>
                    <span className="data text-ivory">{money(i.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              {d.tracking?.number ? (
                <p className="text-[0.9375rem] text-mist">
                  Tracking: <span className="data text-ivory">{[d.tracking.carrier, d.tracking.number].filter(Boolean).join(' ')}</span>
                  {d.tracking.url ? (
                    <>
                      {' '}
                      <a href={d.tracking.url} rel="noopener noreferrer" target="_blank" className="text-glacier underline-offset-4 hover:underline">
                        Track
                      </a>
                    </>
                  ) : null}
                </p>
              ) : null}
              {ds === 'delivered' ? (
                <div className="grid gap-5 bg-basalt p-5 sm:p-6">
                  <p className="text-ivory">
                    Please inspect your stone{d.dates?.inspectionEndsAt ? ` by ${date(d.dates.inspectionEndsAt)}` : ''}. You can have
                    it tested by a lab in this time.
                  </p>
                  <DealButtons orderNumber={order.orderNumber!} dealId={d.id} mode="inspect" />
                </div>
              ) : null}
              {ds === 'disputed' ? (
                <p className="bg-basalt p-5 text-ivory">
                  You reported a problem. BALTORO is reviewing it and will contact you; nothing is paid to the seller meanwhile.
                </p>
              ) : null}
              {!seller?.isHouse && ['accepted', 'payout_due', 'completed'].includes(ds) ? (
                reviewed.has(d.id) ? (
                  <p className="text-[0.875rem] text-mist">Thank you for reviewing {seller?.shopName}.</p>
                ) : (
                  <div className="grid gap-4 border-t border-hairline pt-6">
                    <p className="text-ivory">How was buying from {seller?.shopName}?</p>
                    <ReviewForm dealId={d.id} direction="buyer_to_seller" />
                  </div>
                )
              ) : null}
            </article>
          )
        })}
      </section>

      {/* Totals and delivery */}
      <section className="grid gap-10 sm:grid-cols-2">
        <dl className="grid content-start gap-3 text-[0.9375rem]">
          <div className="flex justify-between gap-4">
            <dt className="text-mist">Stones</dt>
            <dd className="data text-ivory">{money(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mist">Insured shipping</dt>
            <dd className="data text-ivory">{order.shippingQuoted ? money(order.shippingFee) : 'To be quoted'}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-hairline pt-3">
            <dt className="text-ivory">Total</dt>
            <dd className="data text-ivory">{order.shippingQuoted ? money(order.total) : '—'}</dd>
          </div>
        </dl>
        {a ? (
          <div className="text-[0.9375rem]">
            <p className="label mb-3 text-mist">Delivery</p>
            <p className="text-ivory">{a.name}</p>
            <p className="text-mist">
              {[a.line1, a.line2, a.city, a.region, a.postalCode, countryName(a.country)].filter(Boolean).join(', ')}
            </p>
            <p className="data text-mist">{a.phone}</p>
          </div>
        ) : null}
      </section>
    </div>
  )
}
