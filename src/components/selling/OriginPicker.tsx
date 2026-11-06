'use client'

import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'

import { addOriginAction } from '@/app/(frontend)/actions/selling'
import frame from '@/components/maps/world-frame.json'
import { project, roundCoord, unproject } from '@/domain/geo'
import { cn } from '@/utilities/ui'

type Option = { id: number; name: string }

/**
 * Origin for a listing (Update 02+03 D): pick a place, or add one the list does not have.
 * A new place goes to the Owner's queue. Its rough area can be marked by tapping a small
 * world map twice (zoom, then mark); it is stored only to 0.1° (about 10 km).
 */
export function OriginPicker({
  options,
  value,
  onChange,
  onAdded,
  control,
  label,
  placeholder,
}: {
  options: Option[]
  value: string
  onChange: (id: string) => void
  onAdded: (o: Option) => void
  control: string
  label: string
  placeholder: string
}) {
  const t = useTranslations('selling.wizard.originPicker')
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [country, setCountry] = useState('')
  const [region, setRegion] = useState('')
  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(null)
  const [zoom, setZoom] = useState<{ x: number; y: number; w: number } | null>(null)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()

  const view = zoom ?? { x: 0, y: 0, w: frame.width }
  const vh = (view.w * frame.height) / frame.width
  const tap = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const mx = view.x + ((e.clientX - r.left) / r.width) * view.w
    const my = view.y + ((e.clientY - r.top) / r.height) * vh
    if (!zoom) {
      const w = frame.width / 8
      const h = (w * frame.height) / frame.width
      setZoom({ x: Math.min(Math.max(mx - w / 2, 0), frame.width - w), y: Math.min(Math.max(my - h / 2, 0), frame.height - h), w })
      return
    }
    const ll = unproject(frame, mx, my)
    if (ll) setPoint({ lat: roundCoord(ll.lat), lng: roundCoord(ll.lng) })
  }
  const dot = point ? project(frame, point.lng, point.lat) : null

  const send = () =>
    start(async () => {
      const r = await addOriginAction({ name, country, region: region || undefined, lat: point?.lat ?? null, lng: point?.lng ?? null })
      setMessage({ ok: r.ok, text: r.message })
      if (r.ok && r.id) {
        onAdded({ id: r.id, name: r.label ?? name })
        onChange(String(r.id))
        setAdding(false)
      }
    })

  const field = (lbl: string, v: string, set: (v: string) => void, max: number, required = false) => (
    <label className="grid gap-2 text-[0.875rem] text-mist">
      <span>
        {lbl}
        {required ? <span aria-hidden className="text-gold"> *</span> : null}
      </span>
      <input className={control} value={v} maxLength={max} onChange={(e) => set(e.target.value)} />
    </label>
  )

  return (
    <div className="grid gap-3 sm:col-span-2">
      <label className="grid gap-2 text-[0.875rem] text-mist sm:max-w-[calc(50%-0.75rem)]">
        <span>{label}</span>
        <select className={cn(control, 'appearance-none')} value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.id} value={String(o.id)}>
              {o.name}
            </option>
          ))}
        </select>
      </label>

      {message && !adding ? (
        <p role="status" className={cn('text-[0.875rem]', message.ok ? 'text-success' : 'text-gold')}>
          {message.text}
        </p>
      ) : null}

      {!adding ? (
        <button type="button" onClick={() => { setAdding(true); setMessage(null) }} className="justify-self-start text-[0.875rem] text-glacier underline-offset-4 hover:underline">
          {t('add')}
        </button>
      ) : (
        <fieldset className="grid gap-5 border border-hairline p-5 sm:grid-cols-2">
          <legend className="px-2 text-[0.9375rem] text-ivory">{t('addTitle')}</legend>
          <p className="text-[0.8125rem] text-mist sm:col-span-2">{t('addHint')}</p>
          {field(t('name'), name, setName, 80, true)}
          {field(t('country'), country, setCountry, 60, true)}
          {field(t('region'), region, setRegion, 80)}
          <div className="grid gap-2 sm:col-span-2">
            <span className="text-[0.875rem] text-mist">{t('mapLabel')}</span>
            <div className="relative aspect-[1000/448] max-w-xl overflow-hidden border border-hairline bg-[radial-gradient(ellipse_at_center,#15161b,#0a0a0c_75%)]">
              <svg viewBox={`${view.x} ${view.y} ${view.w} ${vh}`} className="absolute inset-0 h-full w-full cursor-crosshair" onClick={tap} role="img" aria-label={t('mapLabel')}>
                <use href="/maps/world.svg#world" />
                {dot ? <rect x={dot.x - view.w / 160} y={dot.y - view.w / 160} width={view.w / 80} height={view.w / 80} fill="#C6A15B" transform={`rotate(45 ${dot.x} ${dot.y})`} /> : null}
              </svg>
            </div>
            <p className="text-[0.8125rem] text-mist-dim">
              {point ? (
                <>
                  {t('marked')} <span className="data">{point.lat.toFixed(1)}, {point.lng.toFixed(1)}</span>
                </>
              ) : (
                t('mapHint')
              )}
              {zoom ? (
                <button type="button" onClick={() => { setZoom(null); setPoint(null) }} className="ms-3 text-glacier underline-offset-4 hover:underline">
                  {t('mapReset')}
                </button>
              ) : null}
            </p>
          </div>
          {message && !message.ok ? (
            <p role="alert" className="text-[0.875rem] text-gold sm:col-span-2">
              {message.text}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-4 sm:col-span-2">
            <button
              type="button"
              disabled={pending || name.trim().length < 2 || country.trim().length < 2}
              onClick={send}
              className="facet bg-gold px-5 py-2.5 text-[0.875rem] text-obsidian [--facet:8px] disabled:opacity-50"
            >
              {pending ? t('sending') : t('send')}
            </button>
            <button type="button" onClick={() => setAdding(false)} className="text-[0.875rem] text-mist hover:text-ivory">
              {t('cancel')}
            </button>
          </div>
        </fieldset>
      )}
    </div>
  )
}
