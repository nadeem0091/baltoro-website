'use client'

import { useTranslations } from 'next-intl'
import { useActionState, useState, useTransition } from 'react'

import { payoutMethodAction, replyReviewAction, respondOfferAction, sellerDealAction, storefrontAction } from '@/app/(frontend)/actions/selling'
import { DirectUpload } from '@/components/upload/DirectUpload'
import { Field, FormMessage, Select, Submit } from '@/components/ui/Form'
import { Button } from '@/components/ui/Button'
import { idle, type FormState } from '@/lib/forms'

const textarea =
  'w-full border border-graphite bg-obsidian px-4 py-3 text-[1rem] text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none'

/** Accept, decline or counter a buyer's offer. */
export function OfferResponse({ offerId, currency }: { offerId: number; currency: string }) {
  const t = useTranslations('selling.offers')
  const [state, action] = useActionState(respondOfferAction, idle)
  const [counter, setCounter] = useState(false)
  if (state.status === 'ok') return <FormMessage state={state} />
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="offerId" value={offerId} />
      {counter ? (
        <div className="flex flex-wrap items-end gap-3">
          <Field label={t('counterLabel', { currency })} name="counter" inputMode="decimal" required className="w-44" />
          <Submit variant="secondary">{t('sendCounter')}</Submit>
          <input type="hidden" name="action" value="counter" />
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          <button type="submit" name="action" value="accept" className="facet-frame inline-flex h-11 items-center px-5 text-[0.75rem] font-medium tracking-[0.16em] text-obsidian uppercase [--facet-border:var(--gold)] [--facet-fill:var(--gold)] [--facet:8px]">
            {t('accept')}
          </button>
          <Button type="button" variant="secondary" className="h-11" onClick={() => setCounter(true)}>
            {t('counter')}
          </Button>
          <button type="submit" name="action" value="decline" className="min-h-11 px-3 text-[0.875rem] text-mist hover:text-ivory">
            {t('decline')}
          </button>
        </div>
      )}
      <FormMessage state={state} />
    </form>
  )
}

/** Mark a deal shipped with courier and tracking number. */
export function ShipForm({ dealId, action: dealAction, label }: { dealId: number; action: 'ship_to_baltoro' | 'ship_to_buyer'; label: string }) {
  const t = useTranslations('selling.deals')
  const [state, action] = useActionState(sellerDealAction, idle)
  if (state.status === 'ok') return <FormMessage state={state} />
  return (
    <form action={action} className="grid max-w-xl gap-4 sm:grid-cols-2">
      <input type="hidden" name="dealId" value={dealId} />
      <input type="hidden" name="action" value={dealAction} />
      <Field label={t('carrier')} name="carrier" required placeholder="DHL, FedEx, TCS…" />
      <Field label={t('trackingNumber')} name="trackingNumber" required />
      <Field label={t('trackingUrl')} name="trackingUrl" type="url" className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <Submit>{label}</Submit>
      </div>
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
    </form>
  )
}

export function ReviewReply({ reviewId }: { reviewId: number }) {
  const t = useTranslations('selling.reviews')
  const [state, action] = useActionState(replyReviewAction, idle)
  if (state.status === 'ok') return <FormMessage state={state} />
  return (
    <form action={action} className="mt-4 grid max-w-xl gap-3">
      <input type="hidden" name="reviewId" value={reviewId} />
      <label className="grid gap-2 text-[0.875rem] text-mist">
        {t('replyLabel')}
        <textarea name="reply" rows={3} maxLength={1000} className={textarea} required />
      </label>
      <div>
        <Submit variant="secondary">{t('replySend')}</Submit>
      </div>
      <FormMessage state={state} />
    </form>
  )
}

export function PayoutMethodFields() {
  const t = useTranslations('selling.payout')
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Select label={t('type')} name="payoutType" required defaultValue="">
        <option value="" disabled>
          {t('choose')}
        </option>
        <option value="iban">{t('types.iban')}</option>
        <option value="jazzcash">{t('types.jazzcash')}</option>
        <option value="easypaisa">{t('types.easypaisa')}</option>
        <option value="payoneer">{t('types.payoneer')}</option>
        <option value="wire">{t('types.wire')}</option>
      </Select>
      <Field label={t('accountName')} name="accountName" required autoComplete="off" hint={t('accountNameHint')} />
      <label className="grid gap-2 text-[0.875rem] text-mist sm:col-span-2">
        <span>
          {t('details')}
          <span aria-hidden className="text-gold"> *</span>
        </span>
        <textarea name="payoutDetails" rows={3} required maxLength={1000} autoComplete="off" className={textarea} />
        <span className="text-[0.8125rem] text-mist-dim">{t('detailsHint')}</span>
      </label>
    </div>
  )
}

export function PayoutMethodForm() {
  const t = useTranslations('selling.payout')
  const [state, action] = useActionState(payoutMethodAction, idle)
  return (
    <form action={action} className="grid max-w-2xl gap-6">
      <PayoutMethodFields />
      <div>
        <Submit>{t('save')}</Submit>
      </div>
      <FormMessage state={state} />
    </form>
  )
}

type Media = { id: number; url: string } | null

export function StorefrontForm({
  initial,
  gems,
}: {
  initial: { tagline: string; about: string; specialties: number[]; logo: Media; banner: Media }
  gems: { id: number; name: string }[]
}) {
  const t = useTranslations('selling.storefront')
  const [tagline, setTagline] = useState(initial.tagline)
  const [about, setAbout] = useState(initial.about)
  const [specialties, setSpecialties] = useState<number[]>(initial.specialties)
  const [logo, setLogo] = useState<Media>(initial.logo)
  const [banner, setBanner] = useState<Media>(initial.banner)
  const [state, setState] = useState<FormState>(idle)
  const [pending, start] = useTransition()

  const save = () =>
    start(async () => {
      setState(await storefrontAction({ tagline, about, specialties, logo: logo?.id ?? null, banner: banner?.id ?? null }))
    })

  const picture = (label: string, value: Media, set: (m: Media) => void, ratio: string) => (
    <div className="grid gap-3">
      <p className="text-[0.875rem] text-mist">{label}</p>
      {value ? (
        <div className="grid gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.url} alt="" className={`w-full bg-basalt object-cover ${ratio}`} />
          <button type="button" className="min-h-11 justify-self-start text-[0.875rem] text-mist hover:text-error" onClick={() => set(null)}>
            {t('remove')}
          </button>
        </div>
      ) : (
        <DirectUpload accept="image" multiple={false} label={t('upload')} onUploaded={(m) => set({ id: m.id, url: m.url })} />
      )}
    </div>
  )

  return (
    <div className="grid max-w-3xl gap-8">
      <div className="grid gap-8 sm:grid-cols-[200px_minmax(0,1fr)]">
        {picture(t('logo'), logo, setLogo, 'aspect-square')}
        {picture(t('banner'), banner, setBanner, 'aspect-[3/1]')}
      </div>
      <label className="grid gap-2 text-[0.875rem] text-mist">
        {t('tagline')}
        <input className="h-12 w-full border border-graphite bg-obsidian px-4 text-[1rem] text-ivory focus:border-gold focus:outline-none" maxLength={120} value={tagline} onChange={(e) => setTagline(e.target.value)} />
      </label>
      <label className="grid gap-2 text-[0.875rem] text-mist">
        {t('story')}
        <textarea rows={8} maxLength={4000} className={textarea} value={about} onChange={(e) => setAbout(e.target.value)} />
        <span className="text-[0.8125rem] text-mist-dim">{t('storyHint')}</span>
      </label>
      <fieldset className="grid gap-3">
        <legend className="mb-3 text-[0.875rem] text-mist">{t('specialties')}</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {gems.map((g) => (
            <label key={g.id} className="flex min-h-11 items-center gap-2 text-[0.9375rem] text-ivory">
              <input
                type="checkbox"
                className="size-4 accent-[var(--gold)]"
                checked={specialties.includes(g.id)}
                onChange={(e) => setSpecialties((s) => (e.target.checked ? [...s, g.id] : s.filter((x) => x !== g.id)))}
              />
              {g.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <Button type="button" disabled={pending} onClick={save}>
          {pending ? t('saving') : t('save')}
        </Button>
      </div>
      <FormMessage state={state} />
    </div>
  )
}
