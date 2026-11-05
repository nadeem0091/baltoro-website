'use client'

import { useTranslations } from 'next-intl'

import { DISTRIBUTIONS, PHENOMENA, SATURATIONS, SECONDARY_HUES, TONES } from '@/domain/colors'
import { cn } from '@/utilities/ui'

export type WizardColor = { id: number; name: string; slug: string; hex: string }
export type WizardShade = { id: number; name: string; familyId: number; gemIds: number[] }

export type ColorDraft = {
  family: string
  shade: string
  secondaryHue: string
  tone: string
  saturation: string
  distribution: string
  ccDaylight: string
  ccIncandescent: string
  phenomena: string[]
  /** The seller confirmed a color that is unusual for the chosen gem */
  colorConfirmed: boolean
}

/**
 * The stone's color (Update 02+03 C): family (required), then a shade from that family with
 * the ones this gem commonly shows first. Colors the gem does not usually come in are allowed
 * after a confirmation. Lab-only terms are never offered here: staff set them from the report.
 */
export function ColorFields({
  colors,
  shades,
  gemId,
  gemName,
  gemColorIds,
  draft,
  set,
  control,
}: {
  colors: WizardColor[]
  shades: WizardShade[]
  gemId: number | null
  gemName: string | null
  /** Families this gem naturally occurs in, walked up the tree; empty when not documented */
  gemColorIds: number[]
  draft: ColorDraft
  set: <K extends keyof ColorDraft>(key: K, value: ColorDraft[K]) => void
  control: string
}) {
  const t = useTranslations('selling.wizard.color')
  const familyId = Number(draft.family)
  const family = colors.find((c) => c.id === familyId)
  const inFamily = shades.filter((s) => s.familyId === familyId)
  const suggestedShades = gemId ? inFamily.filter((s) => s.gemIds.includes(gemId)) : []
  const otherShades = inFamily.filter((s) => !suggestedShades.includes(s))
  const usual = colors.filter((c) => gemColorIds.includes(c.id))
  const unusual = Boolean(draft.family && gemColorIds.length && !gemColorIds.includes(familyId))

  const select = (label: string, value: string, onChange: (v: string) => void, options: readonly { value: string; label: string }[]) => (
    <label className="grid gap-2 text-[0.875rem] text-mist">
      <span>{label}</span>
      <select className={cn(control, 'appearance-none')} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{t('notSure')}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <div className="grid gap-5 sm:col-span-2 sm:grid-cols-2">
      <label className="grid gap-2 text-[0.875rem] text-mist">
        <span>
          {t('family')}
          <span aria-hidden className="text-gold"> *</span>
        </span>
        <select
          className={cn(control, 'appearance-none')}
          value={draft.family}
          onChange={(e) => {
            set('family', e.target.value)
            set('shade', '')
            set('colorConfirmed', false)
          }}
        >
          <option value="">{t('choose')}</option>
          {usual.length ? (
            <optgroup label={t('usualFor', { gem: gemName ?? '' })}>
              {usual.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          ) : null}
          <optgroup label={usual.length ? t('otherColors') : t('allColors')}>
            {colors
              .filter((c) => !usual.includes(c))
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </optgroup>
        </select>
      </label>

      <label className="grid gap-2 text-[0.875rem] text-mist">
        <span>{t('shade')}</span>
        <select className={cn(control, 'appearance-none')} disabled={!inFamily.length} value={draft.shade} onChange={(e) => set('shade', e.target.value)}>
          <option value="">{t('noShade')}</option>
          {suggestedShades.length ? (
            <optgroup label={t('commonFor', { gem: gemName ?? '' })}>
              {suggestedShades.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </optgroup>
          ) : null}
          {otherShades.length ? (
            <optgroup label={suggestedShades.length ? t('otherShades') : t('shades')}>
              {otherShades.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </optgroup>
          ) : null}
        </select>
      </label>

      {unusual ? (
        <label className="check-row sm:col-span-2">
          <input type="checkbox" className="sr-only" checked={draft.colorConfirmed} onChange={(e) => set('colorConfirmed', e.target.checked)} />
          <span aria-hidden className="check-box">
            <svg viewBox="0 0 12 12">
              <use href="#bt-check" />
            </svg>
          </span>
          <span>{t('confirmUnusual', { gem: gemName ?? '', color: family?.name ?? '' })}</span>
        </label>
      ) : null}

      {select(t('secondaryHue'), draft.secondaryHue, (v) => set('secondaryHue', v), SECONDARY_HUES)}
      {select(t('tone'), draft.tone, (v) => set('tone', v), TONES)}
      {select(t('saturation'), draft.saturation, (v) => set('saturation', v), SATURATIONS)}
      {select(t('distribution'), draft.distribution, (v) => set('distribution', v), DISTRIBUTIONS)}

      {family?.slug === 'color-change' ? (
        <>
          <label className="grid gap-2 text-[0.875rem] text-mist">
            <span>{t('daylight')}</span>
            <input className={control} maxLength={60} value={draft.ccDaylight} onChange={(e) => set('ccDaylight', e.target.value)} />
          </label>
          <label className="grid gap-2 text-[0.875rem] text-mist">
            <span>{t('incandescent')}</span>
            <input className={control} maxLength={60} value={draft.ccIncandescent} onChange={(e) => set('ccIncandescent', e.target.value)} />
          </label>
        </>
      ) : null}

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-[0.875rem] text-mist">{t('phenomena')}</legend>
        <div className="grid gap-x-6 sm:grid-cols-2">
          {PHENOMENA.map((p) => {
            const on = draft.phenomena.includes(p.value)
            return (
              <label key={p.value} className="check-row">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={on}
                  onChange={(e) => set('phenomena', e.target.checked ? [...draft.phenomena, p.value] : draft.phenomena.filter((x) => x !== p.value))}
                />
                <span aria-hidden className="check-box">
                  <svg viewBox="0 0 12 12">
                    <use href="#bt-check" />
                  </svg>
                </span>
                {p.label}
              </label>
            )
          })}
        </div>
      </fieldset>
    </div>
  )
}
