'use client'

import { useActionState, useEffect, useState } from 'react'

import { requestViewing, sendContact } from '@/app/(frontend)/actions/inbox'
import { Field, FormMessage, Select, Submit, Turnstile } from '@/components/ui/Form'
import { idle } from '@/lib/forms'

const textarea =
  'w-full border border-graphite bg-obsidian px-4 py-3 text-[1rem] text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none'
const BotTrap = () => <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

export const SUBJECTS = [
  { value: 'stone', label: 'A stone' },
  { value: 'order', label: 'An order' },
  { value: 'trade', label: 'Trade and wholesale' },
  { value: 'selling', label: 'Selling on BALTORO' },
  { value: 'report', label: 'Report a listing or a user' },
  { value: 'press', label: 'Press' },
  { value: 'other', label: 'Something else' },
]

export function ContactForm({ subject, stone }: { subject: string; stone: string }) {
  const [state, action] = useActionState(sendContact, idle)
  if (state.status === 'ok')
    return (
      <div role="status" className="grid gap-3 border border-gold/40 p-8">
        <p className="font-display text-[1.75rem] text-ivory">Thank you</p>
        <p className="text-ivory/90">{state.message}</p>
      </div>
    )
  const initial = SUBJECTS.find((s) => s.value === subject)?.label ?? ''
  return (
    <form action={action} className="grid gap-6 sm:grid-cols-2">
      <Field label="Your name" name="name" required autoComplete="name" maxLength={120} />
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <Field label="Phone or WhatsApp (optional)" name="phone" type="tel" autoComplete="tel" />
      <Select label="Subject" name="subject" required defaultValue={initial}>
        <option value="" disabled>
          Choose…
        </option>
        {SUBJECTS.map((s) => (
          <option key={s.value} value={s.label}>
            {s.label}
          </option>
        ))}
      </Select>
      <Field label="Stone SKU (optional)" name="stones" defaultValue={stone} maxLength={200} placeholder="BAL-AQ-00012" className="sm:col-span-2" />
      <label className="grid gap-2 text-[0.875rem] text-mist sm:col-span-2">
        <span>
          Message<span aria-hidden className="text-gold"> *</span>
        </span>
        <textarea name="message" rows={6} required minLength={10} maxLength={5000} className={textarea} />
      </label>
      <BotTrap />
      <div className="sm:col-span-2">
        <Turnstile />
      </div>
      <div className="sm:col-span-2">
        <Submit pendingLabel="Sending…">Send message</Submit>
      </div>
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
    </form>
  )
}

const HOME_TZ = 'Asia/Karachi'

/** One preferred time, chosen in the visitor's own time zone, shown also in Pakistan time. */
function SlotPicker({ index, tz }: { index: number; tz: string }) {
  const [value, setValue] = useState('')
  const iso = value ? new Date(value).toISOString() : ''
  const there = value
    ? new Intl.DateTimeFormat('en-GB', { timeZone: HOME_TZ, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(value))
    : null
  const sameZone = tz === HOME_TZ
  return (
    <div className="grid gap-1">
      <label className="grid gap-2 text-[0.875rem] text-mist">
        <span>
          {index === 0 ? 'Preferred time' : `Another time (optional)`}
          {index === 0 ? <span aria-hidden className="text-gold"> *</span> : null}
        </span>
        <input
          type="datetime-local"
          required={index === 0}
          step={900}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-12 w-full min-w-0 border border-graphite bg-obsidian px-4 text-[1rem] text-ivory [color-scheme:dark] focus:border-gold focus:outline-none"
        />
      </label>
      <input type="hidden" name="slot" value={iso} />
      {there && !sameZone ? <span className="data text-[0.8125rem] text-mist">= {there} in Pakistan</span> : null}
    </div>
  )
}

export function ViewingForm({ stones }: { stones: string }) {
  const [state, action] = useActionState(requestViewing, idle)
  const [tz, setTz] = useState('UTC')
  // The visitor's own time zone, read in the browser
  useEffect(() => {
    const id = window.setTimeout(() => setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'), 0)
    return () => window.clearTimeout(id)
  }, [])

  if (state.status === 'ok')
    return (
      <div role="status" className="grid gap-3 border border-gold/40 p-8">
        <p className="font-display text-[1.75rem] text-ivory">Thank you</p>
        <p className="text-ivory/90">{state.message}</p>
      </div>
    )
  return (
    <form action={action} className="grid gap-6 sm:grid-cols-2">
      <input type="hidden" name="timezone" value={tz} />
      <Field label="Your name" name="name" required autoComplete="name" maxLength={120} />
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <Field label="WhatsApp or phone" name="phone" type="tel" required autoComplete="tel" hint="With country code." />
      <Select label="How would you like to meet?" name="platform" required defaultValue="whatsapp">
        <option value="whatsapp">WhatsApp video</option>
        <option value="zoom">Zoom</option>
        <option value="google-meet">Google Meet</option>
      </Select>
      <Field label="Stones you would like to see (SKUs, optional)" name="stones" defaultValue={stones} maxLength={200} className="sm:col-span-2" />
      <fieldset className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:col-span-2 lg:grid-cols-3">
        <legend className="mb-3 text-[0.875rem] text-mist">
          Times that suit you, in your time zone <span className="data text-ivory">({tz})</span>
        </legend>
        {[0, 1, 2].map((i) => (
          <SlotPicker key={i} index={i} tz={tz} />
        ))}
      </fieldset>
      <label className="grid gap-2 text-[0.875rem] text-mist sm:col-span-2">
        Anything we should prepare (optional)
        <textarea name="message" rows={4} maxLength={3000} className={textarea} placeholder="Sizes, colors or budget you have in mind…" />
      </label>
      <BotTrap />
      <div className="sm:col-span-2">
        <Turnstile />
      </div>
      <div className="sm:col-span-2">
        <Submit pendingLabel="Sending…">Request a viewing</Submit>
      </div>
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
    </form>
  )
}
