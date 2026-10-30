'use client'

import { useTranslations } from 'next-intl'
import { useActionState } from 'react'

import { buyerOfferFormAction, leaveReviewAction, makeOfferAction, reportAction, startConversation } from '@/app/(frontend)/actions/market'
import { Field, FormMessage, Select, Submit } from '@/components/ui/Form'
import { idle } from '@/lib/forms'

const textarea =
  'w-full border border-graphite bg-obsidian px-4 py-3 text-[1rem] text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none'

export function NewConversationForm({ sku, defaultBody }: { sku: string; defaultBody: string }) {
  const t = useTranslations('market.messages')
  const [state, action] = useActionState(startConversation, idle)
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="sku" value={sku} />
      <label className="grid gap-2 text-[0.875rem] text-mist">
        {t('write')}
        <textarea name="body" rows={6} required maxLength={4000} defaultValue={defaultBody} className={textarea} placeholder={t('placeholder')} />
      </label>
      <p className="text-[0.8125rem] text-mist-dim">{t('protection')}</p>
      <div>
        <Submit pendingLabel={t('sending')}>{t('send')}</Submit>
      </div>
      <FormMessage state={state} />
    </form>
  )
}

export function OfferForm({ sku, currency }: { sku: string; currency: string }) {
  const t = useTranslations('market.offers')
  const [state, action] = useActionState(makeOfferAction, idle)
  return (
    <form action={action} className="grid max-w-xl gap-5">
      <input type="hidden" name="sku" value={sku} />
      <Field label={t('amount', { currency })} name="amount" inputMode="decimal" required autoComplete="off" />
      <Select label={t('validFor')} name="days" defaultValue="3">
        <option value="1">{t('days', { count: 1 })}</option>
        <option value="3">{t('days', { count: 3 })}</option>
        <option value="7">{t('days', { count: 7 })}</option>
      </Select>
      <label className="grid gap-2 text-[0.875rem] text-mist">
        {t('message')}
        <textarea name="message" rows={3} maxLength={1000} className={textarea} />
      </label>
      <div>
        <Submit pendingLabel={t('sending')}>{t('send')}</Submit>
      </div>
      <FormMessage state={state} />
    </form>
  )
}

export function BuyerOfferActions({ offerId, canAcceptCounter }: { offerId: number; canAcceptCounter: boolean }) {
  const t = useTranslations('market.offers')
  const [state, action] = useActionState(buyerOfferFormAction, idle)
  if (state.status === 'ok') return <FormMessage state={state} />
  return (
    <form action={action} className="flex flex-wrap items-center gap-4">
      <input type="hidden" name="offerId" value={offerId} />
      {canAcceptCounter ? (
        <button type="submit" name="action" value="accept_counter" className="facet-frame inline-flex h-11 items-center px-5 text-[0.75rem] font-medium tracking-[0.16em] text-obsidian uppercase [--facet-border:var(--gold)] [--facet-fill:var(--gold)] [--facet:8px]">
          {t('acceptCounter')}
        </button>
      ) : null}
      <button type="submit" name="action" value="withdraw" className="min-h-11 text-[0.875rem] text-mist hover:text-ivory">
        {t('withdraw')}
      </button>
      <FormMessage state={state} />
    </form>
  )
}

function StarField({ name, label, required }: { name: string; label: string; required?: boolean }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-[0.875rem] text-mist">
        {label}
        {required ? <span aria-hidden className="text-gold"> *</span> : null}
      </legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="grid size-11 cursor-pointer place-items-center border border-graphite text-mist has-[:checked]:border-gold has-[:checked]:text-gold has-[:focus-visible]:outline has-[:focus-visible]:outline-glacier">
            <input type="radio" name={name} value={n} required={required} className="sr-only" />
            <span className="data">{n}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Buyer rates the seller after a completed deal (spec 9.7). */
export function ReviewForm({ dealId, direction }: { dealId: number; direction: 'buyer_to_seller' | 'seller_to_buyer' }) {
  const t = useTranslations('market.reviews')
  const [state, action] = useActionState(leaveReviewAction, idle)
  if (state.status === 'ok') return <FormMessage state={state} />
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="dealId" value={dealId} />
      <StarField name="rating" label={t('overall')} required />
      {direction === 'buyer_to_seller' ? (
        <div className="grid gap-5 sm:grid-cols-3">
          <StarField name="accuracy" label={t('accuracy')} />
          <StarField name="communication" label={t('communication')} />
          <StarField name="shipping" label={t('shipping')} />
        </div>
      ) : (
        <StarField name="communication" label={t('communication')} />
      )}
      <label className="grid gap-2 text-[0.875rem] text-mist">
        {t('comment')}
        <textarea name="comment" rows={3} maxLength={2000} className={textarea} />
      </label>
      <div>
        <Submit variant="secondary">{t('submit')}</Submit>
      </div>
      <FormMessage state={state} />
    </form>
  )
}

export function ReportForm({ kind, target, back }: { kind: 'stone' | 'thread' | 'seller'; target: string; back: string }) {
  const t = useTranslations('market.report')
  const [state, action] = useActionState(reportAction, idle)
  if (state.status === 'ok') return <FormMessage state={state} />
  return (
    <form action={action} className="grid max-w-xl gap-5">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="target" value={target} />
      <input type="hidden" name="back" value={back} />
      <Select label={t('reason')} name="reason" required defaultValue="">
        <option value="" disabled>
          {t('choose')}
        </option>
        {(['misdescribed', 'treatment', 'imitation', 'prohibited', 'fraud', 'outside', 'abuse', 'other'] as const).map((r) => (
          <option key={r} value={r}>
            {t(`reasons.${r}`)}
          </option>
        ))}
      </Select>
      <label className="grid gap-2 text-[0.875rem] text-mist">
        {t('details')}
        <textarea name="details" rows={5} maxLength={4000} className={textarea} />
      </label>
      <div>
        <Submit>{t('submit')}</Submit>
      </div>
      <FormMessage state={state} />
    </form>
  )
}
