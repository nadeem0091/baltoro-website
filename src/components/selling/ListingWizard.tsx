'use client'

import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState, useTransition } from 'react'

import { payoutPreviewAction, saveListingAction } from '@/app/(frontend)/actions/selling'
import { DirectUpload, type UploadedMedia } from '@/components/upload/DirectUpload'
import { Button } from '@/components/ui/Button'
import { formatMoney } from '@/domain/money'
import type { PhotoWarning } from '@/domain/photo'
import type { ListingInput } from '@/lib/marketplace/listings'
import { cn } from '@/utilities/ui'

import { ColorFields, type WizardColor, type WizardShade } from './ColorFields'
import { GemPicker, type PickerGem } from './GemPicker'
import { OriginPicker } from './OriginPicker'
import { PhotoGuide } from './PhotoGuide'

export type Option = { id: number; name: string; color?: string; isNone?: boolean }
export type WizardOptions = {
  gems: (Option & PickerGem & { colorIds: number[] })[]
  treatments: Option[]
  shapes: Option[]
  origins: Option[]
  forms: { value: string; label: string }[]
  colors: WizardColor[]
  shades: WizardShade[]
  minPhotos: number
  tiers: { id: number; name: string }[]
  trusted: boolean
  allowLabCreated: boolean
}

export type WizardInitial = {
  id: number | null
  status: string | null
  images: { id: number; url: string }[]
  videos: { id: number; url: string }[]
  values: Partial<Record<keyof Draft, string | boolean | string[]>>
  tradePrices: Record<string, string>
}

/** Everything the form holds, as typed (numbers stay text until saved). */
type Draft = {
  gemType: string
  variety: string
  form: string
  shape: string
  colorName: string
  family: string
  shade: string
  secondaryHue: string
  tone: string
  saturation: string
  distribution: string
  ccDaylight: string
  ccIncandescent: string
  phenomena: string[]
  colorConfirmed: boolean
  clarity: string
  carats: string
  grams: string
  length: string
  width: string
  depth: string
  pieces: string
  specimenMatrix: string
  specimenAssociated: string
  nature: string
  treatment: string
  treatmentNotes: string
  origin: string
  originCountry: string
  currency: string
  pricingUnit: string
  price: string
  priceOnRequest: boolean
  acceptOffers: boolean
  minimumOffer: string
  shortDescription: string
  shipsFromCity: string
  shipsFromCountry: string
  tradeOnly: boolean
  moq: string
}

const EMPTY: Draft = {
  gemType: '',
  variety: '',
  form: 'faceted',
  shape: '',
  colorName: '',
  family: '',
  shade: '',
  secondaryHue: '',
  tone: '',
  saturation: '',
  distribution: '',
  ccDaylight: '',
  ccIncandescent: '',
  phenomena: [],
  colorConfirmed: false,
  clarity: '',
  carats: '',
  grams: '',
  length: '',
  width: '',
  depth: '',
  pieces: '',
  specimenMatrix: '',
  specimenAssociated: '',
  nature: 'natural',
  treatment: '',
  treatmentNotes: '',
  origin: '',
  originCountry: '',
  currency: 'USD',
  pricingUnit: 'stone',
  price: '',
  priceOnRequest: false,
  acceptOffers: false,
  minimumOffer: '',
  shortDescription: '',
  shipsFromCity: '',
  shipsFromCountry: '',
  tradeOnly: false,
  moq: '',
}

const STEPS = ['photos', 'what', 'size', 'nature', 'price', 'review'] as const
type Step = (typeof STEPS)[number]

const num = (s: string) => {
  const n = Number(s.replace(',', '.'))
  return s.trim() && Number.isFinite(n) && n >= 0 ? n : undefined
}
const int = (s: string) => {
  const n = num(s)
  return n === undefined ? undefined : Math.round(n)
}

const control =
  'h-12 w-full border border-graphite bg-obsidian px-4 text-[1rem] text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none'

function Text({ label, hint, value, onChange, inputMode, required, multiline, maxLength }: { label: string; hint?: string; value: string; onChange: (v: string) => void; inputMode?: 'decimal' | 'numeric' | 'text'; required?: boolean; multiline?: boolean; maxLength?: number }) {
  return (
    <label className="grid gap-2 text-[0.875rem] text-mist">
      <span>
        {label}
        {required ? <span aria-hidden className="text-gold"> *</span> : null}
      </span>
      {multiline ? (
        <textarea rows={4} maxLength={maxLength} className={cn(control, 'h-auto py-3')} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={control} inputMode={inputMode} maxLength={maxLength} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint ? <span className="text-[0.8125rem] text-mist-dim">{hint}</span> : null}
    </label>
  )
}

function Choice({ label, value, onChange, options, required, placeholder }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; required?: boolean; placeholder?: string }) {
  return (
    <label className="grid gap-2 text-[0.875rem] text-mist">
      <span>
        {label}
        {required ? <span aria-hidden className="text-gold"> *</span> : null}
      </span>
      <select className={cn(control, 'appearance-none')} value={value} onChange={(e) => onChange(e.target.value)}>
        {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/**
 * The seller's listing wizard (spec 9.4): photos & video → what is it → size →
 * nature & treatment → price → review. Mobile first; the "ticket" beside it
 * fills in as you type and ends with what you will receive.
 */
export function ListingWizard({ options, initial }: { options: WizardOptions; initial: WizardInitial }) {
  const t = useTranslations('selling.wizard')
  const router = useRouter()
  const [step, setStep] = useState<Step>(initial.id ? 'review' : 'photos')
  const [d, setD] = useState<Draft>({ ...EMPTY, ...(initial.values as Partial<Draft>) })
  const [tradePrices, setTradePrices] = useState<Record<string, string>>(initial.tradePrices)
  const [images, setImages] = useState(initial.images)
  const [videos, setVideos] = useState(initial.videos)
  const [origins, setOrigins] = useState(options.origins)
  const [id, setId] = useState(initial.id)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, start] = useTransition()
  const [preview, setPreview] = useState<{ total: number; percent: number; commission: number; payout: number } | null>(null)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }))

  const gem = options.gems.find((g) => String(g.id) === d.gemType)
  // Colors the gem occurs in: its own, or the nearest parent's when it has none of its own
  let gemColorIds: number[] = []
  for (let g = gem, i = 0; g && i < 8 && !gemColorIds.length; i++) {
    gemColorIds = g.colorIds
    const parentId: number | null = g.parentId
    g = parentId !== null ? options.gems.find((x) => x.id === parentId) : undefined
  }
  const unusualColor = Boolean(d.family && gemColorIds.length && !gemColorIds.includes(Number(d.family)))
  const treatment = options.treatments.find((x) => String(x.id) === d.treatment)
  const cut = d.form === 'faceted' || d.form === 'cabochon'

  // "You'll receive…": asked from the server, which knows your commission
  useEffect(() => {
    if (!d.price || d.priceOnRequest) return
    const timer = window.setTimeout(async () => {
      setPreview(await payoutPreviewAction(d.form, d.price, d.pricingUnit, num(d.carats), num(d.grams)))
    }, 400)
    return () => window.clearTimeout(timer)
  }, [d.price, d.form, d.pricingUnit, d.carats, d.grams, d.priceOnRequest])

  const input = (): ListingInput | string => {
    if (!d.gemType) return t('errors.gem')
    if (!d.family) return t('errors.color')
    if (unusualColor && !d.colorConfirmed) return t('errors.colorUnusual')
    if (!d.treatment) return t('errors.treatment')
    return {
      images: images.map((i) => i.id),
      videos: videos.map((v) => v.id),
      has360: false,
      gemType: Number(d.gemType),
      variety: d.variety || undefined,
      form: d.form,
      shape: d.shape ? Number(d.shape) : undefined,
      carats: num(d.carats),
      grams: num(d.grams),
      dimensions: { length: num(d.length), width: num(d.width), depth: num(d.depth) },
      pieces: int(d.pieces),
      specimenMatrix: d.form === 'specimen' ? d.specimenMatrix || undefined : undefined,
      specimenAssociated:
        d.form === 'specimen'
          ? d.specimenAssociated
              .split(',')
              .map((x) => x.trim())
              .filter(Boolean)
          : undefined,
      colorName: d.colorName || undefined,
      family: d.family ? Number(d.family) : undefined,
      shade: d.shade ? Number(d.shade) : undefined,
      secondaryHue: d.secondaryHue || undefined,
      tone: d.tone || undefined,
      saturation: d.saturation || undefined,
      distribution: d.distribution || undefined,
      colorChange: d.ccDaylight || d.ccIncandescent ? { daylight: d.ccDaylight || undefined, incandescent: d.ccIncandescent || undefined } : undefined,
      phenomena: d.phenomena.length ? d.phenomena : undefined,
      clarity: (d.clarity || undefined) as ListingInput['clarity'],
      nature: d.nature as ListingInput['nature'],
      treatment: Number(d.treatment),
      treatmentNotes: d.treatmentNotes || undefined,
      origin: d.origin ? Number(d.origin) : undefined,
      originCountry: d.originCountry || undefined,
      currency: d.currency as ListingInput['currency'],
      pricingUnit: d.pricingUnit as ListingInput['pricingUnit'],
      price: d.price || undefined,
      priceOnRequest: d.priceOnRequest,
      acceptOffers: d.acceptOffers,
      minimumOffer: d.acceptOffers && d.minimumOffer ? d.minimumOffer : undefined,
      shortDescription: d.shortDescription || undefined,
      shipsFromCity: d.shipsFromCity || undefined,
      shipsFromCountry: d.shipsFromCountry || undefined,
      tradePrices: Object.entries(tradePrices).map(([tier, price]) => ({ tier: Number(tier), price })),
      tradeOnly: d.tradeOnly,
      moq: int(d.moq),
    }
  }

  const save = (submit: boolean) =>
    start(async () => {
      setError('')
      setNotice('')
      const v = input()
      if (typeof v === 'string') {
        setError(v)
        setStep(v === t('errors.gem') ? 'what' : 'nature')
        return
      }
      const r = await saveListingAction(v, id, submit)
      if (!r.ok) {
        setError(r.error)
        return
      }
      if (!id) {
        setId(r.id)
        window.history.replaceState(null, '', `/account/selling/listings/${r.id}`)
      }
      if (submit) {
        router.push(`/account/selling/listings?status=${r.status === 'live' ? 'live' : 'pending'}`)
        router.refresh()
      } else setNotice(t('draftSaved'))
    })

  const shownPreview = d.price && !d.priceOnRequest ? preview : null
  const at = STEPS.indexOf(step)
  const go = (dir: 1 | -1) => setStep(STEPS[Math.min(STEPS.length - 1, Math.max(0, at + dir))])

  const moveImage = (from: number, to: number) =>
    setImages((list) => {
      if (to < 0 || to >= list.length) return list
      const next = [...list]
      const [x] = next.splice(from, 1)
      next.splice(to, 0, x)
      return next
    })

  // Photo advice per photo (E9): too small or soft. Kept for this session only.
  const [photoWarn, setPhotoWarn] = useState<Record<number, PhotoWarning[]>>({})
  const onUploaded = (m: UploadedMedia) => {
    if (m.kind === 'video') return setVideos((v) => [...v, { id: m.id, url: m.url }])
    setImages((i) => [...i, { id: m.id, url: m.url }])
    if (m.warnings?.length) setPhotoWarn((w) => ({ ...w, [m.id]: m.warnings! }))
  }

  const unitLabel = useMemo(() => ({ stone: t('unit.stone'), carat: t('unit.carat'), gram: t('unit.gram'), kg: t('unit.kg'), lot: t('unit.lot') }), [t])

  const ticket: { k: string; v: string | null }[] = [
    { k: t('ticket.gem'), v: gem ? [gem.name, d.variety].filter(Boolean).join(', ') : null },
    { k: t('ticket.form'), v: options.forms.find((f) => f.value === d.form)?.label ?? null },
    { k: t('ticket.weight'), v: d.carats ? `${d.carats} ct` : d.grams ? `${d.grams} g` : null },
    { k: t('ticket.size'), v: d.length && d.width ? `${d.length} × ${d.width}${d.depth ? ` × ${d.depth}` : ''} mm` : null },
    { k: t('ticket.nature'), v: d.nature === 'natural' ? t('natural') : t('labCreated') },
    { k: t('ticket.treatment'), v: treatment?.name ?? null },
    { k: t('ticket.photos'), v: `${images.length} / ${options.minPhotos}` },
    { k: t('ticket.price'), v: d.priceOnRequest ? t('priceOnRequest') : d.price ? `${d.currency} ${d.price} ${unitLabel[d.pricingUnit as keyof typeof unitLabel]}` : null },
  ]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 pb-28 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12 lg:pb-0">
      <div className="min-w-0">
        <ol className="mb-10 grid grid-cols-6 gap-1" aria-label={t('stepsLabel')}>
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => setStep(s)}
                aria-current={s === step ? 'step' : undefined}
                className={cn('grid w-full gap-2 pt-1 text-start', 'min-h-11')}
              >
                <span className={cn('h-px w-full', i <= at ? 'bg-gold' : 'bg-graphite')} />
                <span className={cn('text-[0.75rem] leading-tight', s === step ? 'text-ivory' : 'text-mist')}>
                  <span className="data me-1">{i + 1}</span>
                  <span className="hidden sm:inline">{t(`steps.${s}`)}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <h2 className="mb-2 font-display text-[1.75rem] leading-[1.05] text-ivory">{t(`steps.${step}`)}</h2>
        <p className="mb-8 max-w-[60ch] text-mist">{t(`intro.${step}`, { min: options.minPhotos })}</p>

        {step === 'photos' ? (
          <div className="grid gap-8">
            <DirectUpload accept="both" label={t('addPhotos')} onUploaded={onUploaded} />
            {images.length ? (
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4" aria-label={t('photosLabel')}>
                {images.map((m, i) => (
                  <li key={m.id} className="grid gap-1">
                    <div className="relative aspect-square overflow-hidden bg-basalt">
                      <Image src={m.url} alt="" fill sizes="160px" className="object-cover" />
                      {i === 0 ? <span className="label absolute start-1.5 top-1.5 bg-obsidian/80 px-1.5 py-0.5 text-[0.625rem] text-gold">{t('cover')}</span> : null}
                    </div>
                    {photoWarn[m.id]?.length ? (
                      <p className="text-[0.75rem] leading-snug text-gold">{photoWarn[m.id].map((w) => t(`photoWarn.${w}`)).join(' ')}</p>
                    ) : null}
                    <div className="flex justify-between text-[0.75rem]">
                      <button type="button" className="min-h-9 px-1 text-mist hover:text-ivory disabled:opacity-30" disabled={i === 0} onClick={() => moveImage(i, i - 1)} aria-label={t('moveEarlier')}>
                        ‹
                      </button>
                      <button type="button" className="min-h-9 px-1 text-mist hover:text-error" onClick={() => setImages((l) => l.filter((x) => x.id !== m.id))}>
                        {t('remove')}
                      </button>
                      <button type="button" className="min-h-9 px-1 text-mist hover:text-ivory disabled:opacity-30" disabled={i === images.length - 1} onClick={() => moveImage(i, i + 1)} aria-label={t('moveLater')}>
                        ›
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
            {videos.length ? (
              <ul className="grid gap-2">
                {videos.map((v) => (
                  <li key={v.id} className="flex items-center justify-between border border-hairline px-4 py-3 text-[0.875rem] text-ivory">
                    {t('videoAdded')}
                    <button type="button" className="min-h-9 text-mist hover:text-error" onClick={() => setVideos((l) => l.filter((x) => x.id !== v.id))}>
                      {t('remove')}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {images.length && !videos.length ? (
              <p className="border border-gold/40 px-4 py-3 text-[0.875rem] text-ivory">{t('videoNudge')}</p>
            ) : null}
            <PhotoGuide />
          </div>
        ) : null}

        {step === 'what' ? (
          <div className="grid gap-6 sm:grid-cols-2">
            <GemPicker gems={options.gems} value={d.gemType} onChange={(v) => set('gemType', v)} onSuggested={(name) => set('variety', name)} control={control} />
            <Text label={t('fields.variety')} hint={t('hints.variety')} value={d.variety} onChange={(v) => set('variety', v)} maxLength={80} />
            <Choice label={t('fields.form')} required value={d.form} onChange={(v) => set('form', v)} options={options.forms} />
            {cut ? <Choice label={t('fields.shape')} value={d.shape} onChange={(v) => set('shape', v)} placeholder={t('choose')} options={options.shapes.map((s) => ({ value: String(s.id), label: s.name }))} /> : null}
            <Text label={t('fields.colorName')} hint={t('hints.colorName')} value={d.colorName} onChange={(v) => set('colorName', v)} maxLength={80} />
            <ColorFields
              colors={options.colors}
              shades={options.shades}
              gemId={gem?.id ?? null}
              gemName={gem?.name ?? null}
              gemColorIds={gemColorIds}
              draft={d}
              set={set as never}
              control={control}
            />
            <Choice
              label={t('fields.clarity')}
              value={d.clarity}
              onChange={(v) => set('clarity', v)}
              placeholder={t('choose')}
              options={['loupe-clean', 'eye-clean', 'slightly-included', 'included', 'opaque'].map((c) => ({ value: c, label: t(`clarity.${c}`) }))}
            />
          </div>
        ) : null}

        {step === 'size' ? (
          <div className="grid gap-6 sm:grid-cols-2">
            <Text label={t('fields.carats')} inputMode="decimal" value={d.carats} onChange={(v) => set('carats', v)} hint={t('hints.weight')} />
            <Text label={t('fields.grams')} inputMode="decimal" value={d.grams} onChange={(v) => set('grams', v)} />
            <Text label={t('fields.length')} inputMode="decimal" required={cut} value={d.length} onChange={(v) => set('length', v)} />
            <Text label={t('fields.width')} inputMode="decimal" required={cut} value={d.width} onChange={(v) => set('width', v)} />
            <Text label={t('fields.depth')} inputMode="decimal" value={d.depth} onChange={(v) => set('depth', v)} />
            {d.form === 'parcel' || d.form === 'bead' || d.form === 'rough' ? (
              <Text label={t('fields.pieces')} inputMode="numeric" value={d.pieces} onChange={(v) => set('pieces', v)} />
            ) : null}
            {d.form === 'specimen' ? (
              <>
                <Text label={t('fields.specimenMatrix')} hint={t('hints.specimenMatrix')} value={d.specimenMatrix} onChange={(v) => set('specimenMatrix', v)} maxLength={120} />
                <Text label={t('fields.specimenAssociated')} hint={t('hints.specimenAssociated')} value={d.specimenAssociated} onChange={(v) => set('specimenAssociated', v)} />
              </>
            ) : null}
          </div>
        ) : null}

        {step === 'nature' ? (
          <div className="grid gap-6 sm:grid-cols-2">
            <Choice
              label={t('fields.nature')}
              required
              value={d.nature}
              onChange={(v) => set('nature', v)}
              options={[{ value: 'natural', label: t('natural') }, ...(options.allowLabCreated ? [{ value: 'lab-created', label: t('labCreated') }] : [])]}
            />
            <Choice label={t('fields.treatment')} required value={d.treatment} onChange={(v) => set('treatment', v)} placeholder={t('choose')} options={options.treatments.map((x) => ({ value: String(x.id), label: x.name }))} />
            <div className="sm:col-span-2">
              <Text label={t('fields.treatmentNotes')} hint={t('hints.treatmentNotes')} multiline maxLength={1000} value={d.treatmentNotes} onChange={(v) => set('treatmentNotes', v)} />
            </div>
            <OriginPicker
              label={t('fields.origin')}
              placeholder={t('originUnknown')}
              options={origins}
              value={d.origin}
              onChange={(v) => set('origin', v)}
              onAdded={(o) => setOrigins((list) => (list.some((x) => x.id === o.id) ? list : [...list, o]))}
              control={control}
            />
            <p className="text-[0.875rem] text-mist sm:col-span-2">{t('disclosure')}</p>
          </div>
        ) : null}

        {step === 'price' ? (
          <div className="grid gap-6 sm:grid-cols-2">
            <Choice label={t('fields.currency')} value={d.currency} onChange={(v) => set('currency', v)} options={[{ value: 'USD', label: 'USD' }, { value: 'PKR', label: 'PKR' }]} />
            <Choice
              label={t('fields.unit')}
              value={d.pricingUnit}
              onChange={(v) => set('pricingUnit', v)}
              options={(['stone', 'carat', 'gram', 'kg', 'lot'] as const).map((u) => ({ value: u, label: t(`unitName.${u}`) }))}
            />
            <Text label={t('fields.price')} inputMode="decimal" required={!d.priceOnRequest} value={d.price} onChange={(v) => set('price', v)} hint={t('hints.price')} />
            {options.trusted ? (
              <label className="flex items-center gap-3 self-end pb-3 text-[0.9375rem] text-mist">
                <input type="checkbox" className="size-4 accent-[var(--gold)]" checked={d.priceOnRequest} onChange={(e) => set('priceOnRequest', e.target.checked)} />
                {t('priceOnRequest')}
              </label>
            ) : null}
            <label className="flex items-start gap-3 text-[0.9375rem] text-mist sm:col-span-2">
              <input type="checkbox" className="mt-1 size-4 accent-[var(--gold)]" checked={d.acceptOffers} onChange={(e) => set('acceptOffers', e.target.checked)} />
              {t('acceptOffers')}
            </label>
            {d.acceptOffers ? <Text label={t('fields.minimumOffer')} inputMode="decimal" value={d.minimumOffer} onChange={(v) => set('minimumOffer', v)} hint={t('hints.minimumOffer')} /> : null}
            {options.tiers.length ? (
              <fieldset className="grid gap-5 border-t border-hairline pt-6 sm:col-span-2 sm:grid-cols-2">
                <legend className="sr-only">{t('trade.title')}</legend>
                <div className="sm:col-span-2">
                  <p className="text-ivory">{t('trade.title')}</p>
                  <p className="mt-1 text-[0.875rem] text-mist">{t('trade.intro')}</p>
                </div>
                {options.tiers.map((tier) => (
                  <Text
                    key={tier.id}
                    label={t('trade.price', { tier: tier.name })}
                    inputMode="decimal"
                    value={tradePrices[String(tier.id)] ?? ''}
                    onChange={(v) => setTradePrices((p) => ({ ...p, [String(tier.id)]: v }))}
                  />
                ))}
                <Text label={t('trade.moq')} inputMode="numeric" value={d.moq} onChange={(v) => set('moq', v)} hint={t('trade.moqHint')} />
                <label className="flex items-start gap-3 self-end pb-3 text-[0.9375rem] text-mist">
                  <input type="checkbox" className="mt-1 size-4 accent-[var(--gold)]" checked={d.tradeOnly} onChange={(e) => set('tradeOnly', e.target.checked)} />
                  {t('trade.only')}
                </label>
              </fieldset>
            ) : null}
          </div>
        ) : null}

        {step === 'review' ? (
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Text label={t('fields.shortDescription')} hint={t('hints.shortDescription')} multiline maxLength={280} value={d.shortDescription} onChange={(v) => set('shortDescription', v)} />
            </div>
            <Text label={t('fields.shipsFromCity')} value={d.shipsFromCity} onChange={(v) => set('shipsFromCity', v)} maxLength={80} />
            <Text label={t('fields.shipsFromCountry')} value={d.shipsFromCountry} onChange={(v) => set('shipsFromCountry', v)} maxLength={80} />
            <p className="text-[0.875rem] text-mist sm:col-span-2">{options.trusted ? t('reviewTrusted') : t('reviewNew')}</p>
          </div>
        ) : null}

        <div className="mt-10 grid gap-4">
          {error ? (
            <p role="alert" className="text-error">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p role="status" className="text-success">
              {notice}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            {at > 0 ? (
              <Button type="button" variant="secondary" onClick={() => go(-1)}>
                {t('back')}
              </Button>
            ) : null}
            {step !== 'review' ? (
              <Button type="button" onClick={() => go(1)}>
                {t('next')}
              </Button>
            ) : (
              <Button type="button" disabled={pending} onClick={() => save(true)}>
                {pending ? t('saving') : options.trusted ? t('publish') : t('sendForReview')}
              </Button>
            )}
            <button type="button" disabled={pending} onClick={() => save(false)} className="min-h-12 px-3 text-[0.875rem] text-glacier underline-offset-4 hover:underline disabled:opacity-50">
              {t('saveDraft')}
            </button>
          </div>
        </div>
      </div>

      {/* The ticket: what buyers will see, filling in as you go */}
      <aside aria-label={t('ticket.label')} className="hidden lg:block">
        <div className="facet-frame sticky top-[calc(var(--bar-h)+var(--nav-h)+1.5rem)] grid gap-4 p-6 [--facet-border:color-mix(in_oklab,var(--gold)_30%,transparent)] [--facet-fill:var(--basalt)] [--facet:14px]">
          <div className="relative aspect-[4/5] overflow-hidden bg-obsidian">
            {images[0] ? (
              <Image src={images[0].url} alt="" fill sizes="300px" className="object-cover" />
            ) : (
              <div className="spotlight grid h-full place-items-center">
                <span className="block size-16 rotate-45" style={{ background: gem?.color ?? 'var(--graphite)', opacity: 0.6 }} />
              </div>
            )}
          </div>
          <dl className="grid gap-2">
            {ticket.map((r) => (
              <div key={r.k} className="flex justify-between gap-4 border-b border-hairline pb-2 text-[0.8125rem]">
                <dt className="text-mist">{r.k}</dt>
                <dd className={cn('data text-end', r.v ? 'text-ivory' : 'text-mist-dim')}>{r.v ?? '—'}</dd>
              </div>
            ))}
          </dl>
          <Payout preview={shownPreview} currency={d.currency} t={t} />
        </div>
      </aside>

      {/* Phones: the payout line stays in view */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-basalt/95 px-4 py-3 backdrop-blur lg:hidden">
        <Payout preview={shownPreview} currency={d.currency} t={t} compact />
      </div>
    </div>
  )
}

function Payout({ preview, currency, t, compact }: { preview: { total: number; percent: number; commission: number; payout: number } | null; currency: string; t: ReturnType<typeof useTranslations>; compact?: boolean }) {
  if (!preview)
    return <p className={cn('text-mist', compact ? 'text-[0.875rem]' : 'text-[0.8125rem]')}>{t('payout.empty')}</p>
  return (
    <div aria-live="polite">
      <p className={cn('text-mist', compact ? 'text-[0.8125rem]' : 'text-[0.8125rem]')}>{t('payout.receive')}</p>
      <p className={cn('data text-gold', compact ? 'text-[1.25rem]' : 'text-[1.5rem]')}>{formatMoney(preview.payout, currency)}</p>
      <p className="text-[0.75rem] text-mist">
        {t('payout.detail', { price: formatMoney(preview.total, currency), percent: preview.percent, commission: formatMoney(preview.commission, currency) })}
      </p>
    </div>
  )
}
