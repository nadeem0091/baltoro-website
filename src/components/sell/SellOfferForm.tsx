'use client'

import { useTranslations } from 'next-intl'
import { useActionState, useState } from 'react'

import { offerToBaltoro } from '@/app/(frontend)/actions/inbox'
import { CountrySelect } from '@/components/account/AccountForms'
import { Field, FormMessage, Select, Submit, Turnstile } from '@/components/ui/Form'
import { shrinkPhoto } from '@/components/upload/shrink'
import { idle } from '@/lib/forms'

const textarea =
  'w-full border border-graphite bg-obsidian px-4 py-3 text-[1rem] text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none'

/** "Sell directly to BALTORO" (spec 11). Works on basic phones: photos are shrunk before sending. */
export function SellOfferForm({ gems, forms }: { gems: { id: number; name: string }[]; forms: { value: string; label: string }[] }) {
  const t = useTranslations('sell.form')
  const [count, setCount] = useState(0)
  const [state, action] = useActionState(async (prev: Parameters<typeof offerToBaltoro>[0], form: FormData) => {
    const photos = form.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0)
    form.delete('photos')
    for (const p of photos.slice(0, 6)) form.append('photos', await shrinkPhoto(p))
    return offerToBaltoro(prev, form)
  }, idle)

  if (state.status === 'ok')
    return (
      <div role="status" className="grid gap-3 border border-gold/40 p-8">
        <p className="font-display text-[1.75rem] leading-tight text-ivory">{t('thanksTitle')}</p>
        <p className="text-ivory/90">{state.message}</p>
      </div>
    )

  return (
    <form action={action} className="grid gap-6 sm:grid-cols-2">
      <Field label={t('name')} name="name" required autoComplete="name" maxLength={120} />
      <Field label={t('phone')} name="phone" type="tel" required autoComplete="tel" hint={t('phoneHint')} />
      <Field label={t('email')} name="email" type="email" autoComplete="email" />
      <CountrySelect />
      <Field label={t('region')} name="region" maxLength={120} hint={t('regionHint')} className="sm:col-span-2" />
      <Select label={t('gem')} name="gemType" defaultValue="">
        <option value="">{t('gemOtherOption')}</option>
        {gems.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </Select>
      <Field label={t('gemOther')} name="gemOther" maxLength={80} />
      <Select label={t('form')} name="form" defaultValue="">
        <option value="">{t('choose')}</option>
        {forms.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </Select>
      <Field label={t('weight')} name="weight" maxLength={80} hint={t('weightHint')} />
      <Field label={t('quantity')} name="quantity" maxLength={80} />
      <Field label={t('askingPrice')} name="askingPrice" maxLength={80} hint={t('askingPriceHint')} />
      <label className="grid gap-2 text-[0.875rem] text-mist sm:col-span-2">
        {t('notes')}
        <textarea name="notes" rows={4} maxLength={3000} className={textarea} placeholder={t('notesPlaceholder')} />
      </label>
      <label className="grid gap-2 text-[0.875rem] text-mist sm:col-span-2">
        {t('photos')}
        <input
          type="file"
          name="photos"
          accept="image/*"
          multiple
          onChange={(e) => setCount(Math.min(6, e.target.files?.length ?? 0))}
          className="block w-full border border-dashed border-mist/40 bg-obsidian px-4 py-4 text-[0.9375rem] text-ivory file:me-4 file:border-0 file:bg-graphite file:px-4 file:py-2 file:text-ivory"
        />
        <span className="text-[0.8125rem] text-mist-dim">{count ? t('photosChosen', { count }) : t('photosHint')}</span>
      </label>
      <Field label={t('video')} name="videoLink" type="url" placeholder="https://" hint={t('videoHint')} className="sm:col-span-2" />
      {/* Bots fill this in; people never see it */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem] text-mist sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1 size-4 accent-[var(--gold)]" />
        <span>{t('consent')}</span>
      </label>
      <div className="sm:col-span-2">
        <Turnstile />
      </div>
      <div className="sm:col-span-2">
        <Submit pendingLabel={t('sending')}>{t('submit')}</Submit>
      </div>
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
    </form>
  )
}
