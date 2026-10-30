'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useActionState, useState } from 'react'

import { applyToSell } from '@/app/(frontend)/actions/selling'
import { CountrySelect } from '@/components/account/AccountForms'
import { Checkbox, Field, FormMessage, Select, Submit } from '@/components/ui/Form'
import { idle } from '@/lib/forms'

import { PayoutMethodFields } from './SellerForms'

/** Shrinks a phone photo before sending (weak connections) and drops its EXIF/GPS. PDFs pass through. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : file
  } catch {
    return file
  }
}

function DocInput({ name, label, hint, required, multiple }: { name: string; label: string; hint: string; required?: boolean; multiple?: boolean }) {
  const [names, setNames] = useState<string[]>([])
  return (
    <label className="grid gap-2 text-[0.875rem] text-mist">
      <span>
        {label}
        {required ? <span aria-hidden className="text-gold"> *</span> : null}
      </span>
      <input
        type="file"
        name={name}
        required={required}
        multiple={multiple}
        accept="image/*,application/pdf"
        onChange={(e) => setNames(Array.from(e.target.files ?? []).map((f) => f.name))}
        className="block w-full border border-dashed border-mist/40 bg-obsidian px-4 py-4 text-[0.9375rem] text-ivory file:me-4 file:border-0 file:bg-graphite file:px-4 file:py-2 file:text-ivory"
      />
      <span className="text-[0.8125rem] text-mist-dim">{names.length ? names.join(', ') : hint}</span>
    </label>
  )
}

export function ApplyForm({ gems, defaults }: { gems: { id: number; name: string }[]; defaults: { phone: string } }) {
  const t = useTranslations('selling.apply')
  const [state, action] = useActionState(async (prev: Parameters<typeof applyToSell>[0], form: FormData) => {
    for (const key of ['idDocument', 'selfie']) {
      const f = form.get(key)
      if (f instanceof File && f.size) form.set(key, await shrink(f))
    }
    const business = form.getAll('business').filter((f): f is File => f instanceof File && f.size > 0)
    form.delete('business')
    for (const b of business.slice(0, 3)) form.append('business', await shrink(b))
    return applyToSell(prev, form)
  }, idle)

  if (state.status === 'ok')
    return (
      <div className="grid gap-4 border border-hairline p-8">
        <p className="text-ivory">{state.message}</p>
        <Link href="/account" className="text-glacier underline-offset-4 hover:underline">
          {t('backToAccount')}
        </Link>
      </div>
    )

  return (
    <form action={action} className="grid max-w-3xl gap-12">
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 font-display text-[1.75rem] text-ivory">{t('shop')}</legend>
        <Field label={t('shopName')} name="shopName" required maxLength={80} className="sm:col-span-2" />
        <label className="grid gap-2 text-[0.875rem] text-mist sm:col-span-2">
          <span>
            {t('about')}
            <span aria-hidden className="text-gold"> *</span>
          </span>
          <textarea name="about" rows={5} required minLength={30} maxLength={4000} className="w-full border border-graphite bg-obsidian px-4 py-3 text-[1rem] text-ivory focus:border-gold focus:outline-none" />
          <span className="text-[0.8125rem] text-mist-dim">{t('aboutHint')}</span>
        </label>
        <Field label={t('city')} name="city" required maxLength={80} />
        <CountrySelect />
        <Field label={t('phone')} name="phone" type="tel" required defaultValue={defaults.phone} hint={t('phoneHint')} />
        <Select label={t('sellerType')} name="sellerType" required defaultValue="">
          <option value="" disabled>
            {t('choose')}
          </option>
          {(['miner', 'dealer', 'cutter', 'collector', 'company'] as const).map((v) => (
            <option key={v} value={v}>
              {t(`types.${v}`)}
            </option>
          ))}
        </Select>
        <fieldset className="sm:col-span-2">
          <legend className="mb-3 text-[0.875rem] text-mist">{t('specialties')}</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {gems.map((g) => (
              <label key={g.id} className="flex min-h-11 items-center gap-2 text-[0.9375rem] text-ivory">
                <input type="checkbox" name="specialties" value={g.id} className="size-4 accent-[var(--gold)]" />
                {g.name}
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-2 font-display text-[1.75rem] text-ivory">{t('identity')}</legend>
        <p className="max-w-[60ch] text-[0.9375rem] text-mist">{t('identityNote')}</p>
        <DocInput name="idDocument" label={t('idDocument')} hint={t('idDocumentHint')} required />
        <DocInput name="selfie" label={t('selfie')} hint={t('selfieHint')} required />
        <DocInput name="business" label={t('business')} hint={t('businessHint')} multiple />
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-2 font-display text-[1.75rem] text-ivory">{t('payout')}</legend>
        <p className="max-w-[60ch] text-[0.9375rem] text-mist">{t('payoutNote')}</p>
        <PayoutMethodFields />
      </fieldset>

      <div className="grid gap-6">
        <Checkbox
          name="agreement"
          required
          label={
            <>
              {t('agreement')}{' '}
              <Link href="/policies/seller-agreement" className="text-glacier underline-offset-4 hover:underline">
                {t('agreementLink')}
              </Link>
            </>
          }
        />
        <div>
          <Submit pendingLabel={t('sending')}>{t('submit')}</Submit>
        </div>
        <FormMessage state={state} />
      </div>
    </form>
  )
}
