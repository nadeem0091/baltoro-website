'use client'

import Link from 'next/link'
import { useActionState } from 'react'

import { answerQuoteAction, applyForTrade, sendQuoteRequest, setTradeAlerts } from '@/app/(frontend)/actions/trade'
import { CountrySelect } from '@/components/account/AccountForms'
import { Field, FormMessage, Select, Submit } from '@/components/ui/Form'
import { idle } from '@/lib/forms'

const textarea =
  'w-full border border-graphite bg-obsidian px-4 py-3 text-[1rem] text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none'

export function TradeApplyForm({ gems }: { gems: { id: number; name: string }[] }) {
  const [state, action] = useActionState(applyForTrade, idle)
  if (state.status === 'ok')
    return (
      <div className="grid gap-4 border border-hairline p-8">
        <p className="text-ivory">{state.message}</p>
        <Link href="/collection" className="text-glacier underline-offset-4 hover:underline">
          Browse the collection meanwhile
        </Link>
      </div>
    )
  return (
    <form action={action} className="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Field label="Business name" name="businessName" required maxLength={120} className="sm:col-span-2" />
      <Select label="Type of business" name="businessType" required defaultValue="">
        <option value="" disabled>
          Choose…
        </option>
        {['jeweler', 'designer', 'dealer', 'cutter', 'manufacturer', 'retailer'].map((v) => (
          <option key={v} value={v}>
            {v[0].toUpperCase() + v.slice(1)}
          </option>
        ))}
      </Select>
      <CountrySelect />
      <Field label="Website or social media page" name="website" type="url" placeholder="https://" maxLength={300} />
      <Field label="Expected monthly volume" name="monthlyVolume" maxLength={120} hint="For example: 50 to 100 ct a month, or USD 5,000." />
      <fieldset className="sm:col-span-2">
        <legend className="mb-3 text-[0.875rem] text-mist">Gems you buy most (we email you new arrivals in these)</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          {gems.map((g) => (
            <label key={g.id} className="flex min-h-11 items-center gap-2 text-[0.9375rem] text-ivory">
              <input type="checkbox" name="gems" value={g.id} className="size-4 accent-[var(--gold)]" />
              {g.name}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-2 text-[0.875rem] text-mist sm:col-span-2">
        Anything else we should know (optional)
        <textarea name="message" rows={4} maxLength={2000} className={textarea} />
      </label>
      <label className="grid gap-2 text-[0.875rem] text-mist sm:col-span-2">
        Business documents (optional, up to 3)
        <input
          type="file"
          name="documents"
          multiple
          accept="image/*,application/pdf"
          className="block w-full border border-dashed border-mist/40 bg-obsidian px-4 py-4 text-[0.9375rem] text-ivory file:me-4 file:border-0 file:bg-graphite file:px-4 file:py-2 file:text-ivory"
        />
        <span className="text-[0.8125rem] text-mist-dim">For example a business registration or a trade card. Kept private: only the BALTORO Owner can open them.</span>
      </label>
      <div className="sm:col-span-2">
        <Submit pendingLabel="Sending…">Send application</Submit>
      </div>
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
    </form>
  )
}

export function QuoteRequestForm({ items }: { items: { id: number; title: string; sku: string }[] }) {
  const [state, action] = useActionState(sendQuoteRequest, idle)
  return (
    <form action={action} className="grid gap-8">
      <ul className="border-t border-hairline">
        {items.map((i) => (
          <li key={i.id} className="grid gap-3 border-b border-hairline py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-6">
            <p className="min-w-0 text-ivory">
              {i.title} <span className="data ms-1 text-[0.8125rem] text-mist">{i.sku}</span>
            </p>
            <label className="grid gap-1 text-[0.8125rem] text-mist">
              Quantity or size you need (optional)
              <input name={`request-${i.id}`} maxLength={200} className="h-11 w-full border border-graphite bg-obsidian px-3 text-[0.9375rem] text-ivory focus:border-gold focus:outline-none" />
            </label>
          </li>
        ))}
      </ul>
      <label className="grid max-w-2xl gap-2 text-[0.875rem] text-mist">
        Note for the sellers (optional)
        <textarea name="note" rows={4} maxLength={2000} className={textarea} placeholder="Delivery country, timing, matching pairs…" />
      </label>
      <p className="max-w-[60ch] text-[0.875rem] text-mist">Stones from different sellers become separate requests. Each seller sees only their own stones and answers with a price you can then pay at checkout.</p>
      <div>
        <Submit pendingLabel="Sending…">Send quote request</Submit>
      </div>
      <FormMessage state={state} />
    </form>
  )
}

export function TradeAlertsForm({ gems, selected }: { gems: { id: number; name: string }[]; selected: number[] }) {
  const [state, action] = useActionState(setTradeAlerts, idle)
  return (
    <form action={action} className="grid gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        {gems.map((g) => (
          <label key={g.id} className="flex min-h-11 items-center gap-2 text-[0.9375rem] text-ivory">
            <input type="checkbox" name="gems" value={g.id} defaultChecked={selected.includes(g.id)} className="size-4 accent-[var(--gold)]" />
            {g.name}
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Submit variant="secondary">Save</Submit>
        <FormMessage state={state} />
      </div>
    </form>
  )
}

/** The seller (or BALTORO) answers a quote: a total price per stone, or a polite no. */
export function QuoteAnswerForm({
  quoteId,
  items,
  labels,
}: {
  quoteId: number
  items: { index: number; title: string; sku: string; request: string | null; currency: string; listed: string | null }[]
  labels: Record<'price' | 'listed' | 'reply' | 'valid' | 'days' | 'send' | 'decline' | 'sending', string>
}) {
  const [state, action] = useActionState(answerQuoteAction, idle)
  if (state.status === 'ok') return <FormMessage state={state} />
  return (
    <form action={action} className="grid gap-6">
      <input type="hidden" name="quoteId" value={quoteId} />
      <ul className="border-t border-hairline">
        {items.map((i) => (
          <li key={i.index} className="grid gap-3 border-b border-hairline py-5 sm:grid-cols-[minmax(0,1fr)_200px] sm:items-end sm:gap-6">
            <div className="min-w-0">
              <p className="text-ivory">
                {i.title} <span className="data ms-1 text-[0.8125rem] text-mist">{i.sku}</span>
              </p>
              {i.request ? <p className="mt-1 text-[0.875rem] text-ivory/90">“{i.request}”</p> : null}
              {i.listed ? (
                <p className="data mt-1 text-[0.8125rem] text-mist">
                  {labels.listed} {i.listed}
                </p>
              ) : null}
            </div>
            <Field label={`${labels.price} (${i.currency})`} name={`price-${i.index}`} inputMode="decimal" autoComplete="off" />
          </li>
        ))}
      </ul>
      <label className="grid max-w-2xl gap-2 text-[0.875rem] text-mist">
        {labels.reply}
        <textarea name="reply" rows={3} maxLength={2000} className={textarea} />
      </label>
      <Select label={labels.valid} name="validDays" defaultValue="7" className="max-w-xs">
        {[3, 7, 14, 30].map((d) => (
          <option key={d} value={d}>
            {d} {labels.days}
          </option>
        ))}
      </Select>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          name="action"
          value="quote"
          className="facet-frame inline-flex h-12 items-center px-7 text-[0.75rem] font-medium tracking-[0.16em] text-obsidian uppercase [--facet-border:var(--gold)] [--facet-fill:var(--gold)] [--facet:9px]"
        >
          {labels.send}
        </button>
        <button type="submit" name="action" value="decline" className="min-h-11 px-3 text-[0.875rem] text-mist hover:text-ivory">
          {labels.decline}
        </button>
      </div>
      <FormMessage state={state} />
    </form>
  )
}
