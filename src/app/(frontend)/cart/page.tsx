import configPromise from '@payload-config'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import { removeFromCart } from '@/app/(frontend)/actions/buying'
import { CheckoutForm } from '@/components/account/AccountForms'
import { BagTotals, type BagGroup } from '@/components/cart/BagTotals'
import { GemArt } from '@/components/stone/GemArt'
import { ButtonLink } from '@/components/ui/Button'
import { formatMoney } from '@/domain/money'
import { readCart } from '@/lib/cart'
import { CARD_POPULATE } from '@/lib/catalog/queries'
import { countryName } from '@/lib/countries'
import { linePrice } from '@/lib/commerce/checkout'
import { acceptedOfferPrice } from '@/lib/marketplace/conversations'
import { tradeLinePrices } from '@/lib/trade/catalog'
import { stoneHref } from '@/lib/links'
import { currentUser } from '@/lib/security'
import { getPublicMarketplaceFacts } from '@/lib/settings'
import { STONE_CARD_SELECT, toStoneCardView } from '@/lib/views/stone'

export const metadata: Metadata = { title: 'Your bag', robots: { index: false } }

export default async function CartPage() {
  const [ids, user, facts] = await Promise.all([readCart(), currentUser(), getPublicMarketplaceFacts()])
  const payload = await getPayload({ config: configPromise })
  const res = ids.length
    ? await payload.find({
        collection: 'stones',
        overrideAccess: false,
        // As the visitor, so trade buyers keep trade-only stones in their bag
        ...(user ? { user: { ...user, collection: 'users' as const } } : {}),
        where: { id: { in: ids } },
        depth: 1,
        limit: 30,
        select: { ...STONE_CARD_SELECT, sku: true },
        populate: { ...CARD_POPULATE, 'seller-profiles': { ...CARD_POPULATE['seller-profiles'], level: true } },
      })
    : { docs: [] }
  // An accepted offer sets this buyer's price (the same rule checkout uses on the server)
  const offers = new Map<number, number>()
  if (user) for (const d of res.docs) {
    const o = await acceptedOfferPrice(payload, user.id, d.id)
    if (o) offers.set(d.id, o.price)
  }
  const trade = await tradeLinePrices(payload, user, res.docs.map((d) => d.id))
  const items = res.docs
    .map((d) => ({
      view: toStoneCardView(d as never),
      total: offers.get(d.id) ?? trade.get(d.id) ?? linePrice(d as never),
      offer: offers.has(d.id),
      tradePrice: !offers.has(d.id) && trade.has(d.id),
      currency: d.currency,
    }))
    .filter((x) => x.view !== null)
  const totals = new Map<string, number>()
  for (const i of items) if (i.view!.status === 'live' && i.total) totals.set(i.currency, (totals.get(i.currency) ?? 0) + i.total)
  const unavailable = items.filter((i) => i.view!.status !== 'live')
  // One shipment per seller and currency, as checkout makes one deal each (E2)
  const groups = new Map<string, BagGroup>()
  for (const d of res.docs) {
    const i = items.find((x) => x.view!.id === d.id)
    if (!i || i.view!.status !== 'live' || !i.total) continue
    const seller = typeof d.seller === 'object' ? d.seller : null
    const key = `${seller?.id ?? 0}:${i.currency}`
    const g = groups.get(key) ?? {
      currency: i.currency,
      subtotal: 0,
      baltoroShips: Boolean(seller?.isHouse) || !facts.allowRouteB || seller?.level !== 'trusted',
    }
    g.subtotal += i.total
    groups.set(key, g)
  }

  return (
    <div className="container-x grid gap-12 pt-10 pb-24 lg:grid-cols-12 lg:gap-14 lg:pt-16">
      <section className="lg:col-span-7" aria-labelledby="bag">
        <h1 id="bag" className="text-d2 text-ivory">
          Your bag
        </h1>
        {items.length ? (
          <ul className="mt-10 border-t border-hairline">
            {items.map(({ view: s, total, offer, tradePrice }) => (
              <li key={s!.id} className="grid grid-cols-[88px_1fr] gap-5 border-b border-hairline py-6 sm:grid-cols-[112px_1fr_auto]">
                <Link href={stoneHref(s!)} className="block aspect-square overflow-hidden bg-basalt">
                  {s!.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s!.image.url.replace('/upload/', '/upload/f_auto,q_auto,c_fill,w_240,h_240/')} alt={s!.image.alt} className="h-full w-full object-cover" />
                  ) : (
                    <GemArt form={s!.form} shape={s!.art.shape} color={s!.art.color} seed={s!.sku} label={s!.title} className="h-full w-full" />
                  )}
                </Link>
                <div className="min-w-0">
                  <Link href={stoneHref(s!)} className="font-display text-[1.375rem] leading-tight text-ivory hover:text-gold">
                    {s!.title}
                  </Link>
                  <p className="data mt-1 text-[0.8125rem] text-mist">{s!.sku}</p>
                  <p className="mt-1 text-[0.875rem] text-mist">
                    {s!.seller.isHouse ? 'From BALTORO' : `From ${s!.seller.name}`} · {s!.treatment.isNone ? 'Untreated' : s!.treatment.name}
                  </p>
                  {s!.status !== 'live' ? <p className="mt-2 text-[0.875rem] text-error">No longer available</p> : null}
                  <form action={removeFromCart} className="mt-2">
                    <input type="hidden" name="id" value={s!.id} />
                    <button type="submit" className="min-h-11 text-[0.8125rem] text-mist underline-offset-4 hover:text-ivory hover:underline">
                      Remove
                    </button>
                  </form>
                </div>
                <p className="data col-start-2 text-ivory sm:col-start-auto">
                  {total && (s!.price || offer) ? formatMoney(total, s!.price?.currency ?? res.docs.find((d) => d.id === s!.id)!.currency) : 'On request'}
                  {offer ? <span className="block text-[0.75rem] text-gold">Your agreed price</span> : tradePrice ? <span className="block text-[0.75rem] text-gold">Trade price</span> : null}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-10 grid justify-items-start gap-5">
            <p className="text-mist">Your bag is empty.</p>
            <ButtonLink href="/collection">Explore the Collection</ButtonLink>
          </div>
        )}
      </section>

      {items.length ? (
        <aside className="lg:col-span-5" aria-label="Checkout">
          <div className="grid gap-8 border border-hairline p-6 sm:p-8 lg:sticky lg:top-[calc(var(--bar-h)+var(--nav-h)+1.5rem)]">
            <BagTotals groups={[...groups.values()]} rows={facts.shipping} />
            {totals.size > 1 ? (
              <p className="text-[0.875rem] text-mist">Stones priced in different currencies become separate orders.</p>
            ) : null}
            {unavailable.length ? (
              <p className="text-[0.875rem] text-error">Please remove the stones that are no longer available.</p>
            ) : null}
            <p className="text-[0.875rem] text-mist">
              Secure Deal: you pay BALTORO, never the seller, and have {facts.inspectionDays} days after delivery to accept the
              stone or report a problem.
            </p>
            {!user ? (
              <div className="grid gap-3">
                <ButtonLink href="/account/sign-in?next=/cart&method=code">Check out with your email</ButtonLink>
                <ButtonLink href="/account/sign-in?next=/cart" variant="secondary">
                  Sign in with a password
                </ButtonLink>
                <p className="text-[0.8125rem] text-mist">No password needed: we email you a code, and your account is made on the way.</p>
              </div>
            ) : !user._verified ? (
              <p className="text-ivory">Please confirm your email address (check your inbox) before buying.</p>
            ) : !unavailable.length ? (
              <CheckoutForm
                addresses={(user.addresses ?? []).map((a) => ({
                  id: a.id ?? '',
                  summary: [a.name, a.line1, a.city, countryName(a.country)].filter(Boolean).join(', '),
                }))}
              />
            ) : null}
          </div>
        </aside>
      ) : null}
    </div>
  )
}
