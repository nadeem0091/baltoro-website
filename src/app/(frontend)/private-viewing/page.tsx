import type { Metadata } from 'next'

import { ViewingForm } from '@/components/inbox/InboxForms'

export const metadata: Metadata = {
  title: 'Private viewing',
  description: 'See BALTORO stones live on a video call, turned in daylight, before you decide. Choose times in your own time zone.',
  alternates: { canonical: '/private-viewing' },
}

type Props = { searchParams: Promise<{ stone?: string }> }

const STEPS = [
  { t: 'Choose your times', d: 'Pick up to three times that suit you, in your own time zone.' },
  { t: 'We confirm', d: 'BALTORO confirms one of them by email or WhatsApp.' },
  { t: 'See the stones live', d: 'On WhatsApp video, Zoom or Google Meet. Ask us to show anything you want to see.' },
]

export default async function PrivateViewingPage({ searchParams }: Props) {
  const raw = (await searchParams).stone ?? ''
  const stones = raw
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter((s) => /^[A-Z0-9-]{3,40}$/.test(s))
    .slice(0, 10)
    .join(', ')

  return (
    <div className="container-x grid gap-14 pt-12 pb-24 lg:grid-cols-12 lg:pt-20">
      <div className="lg:col-span-4">
        <h1 className="text-d1 text-ivory">Private viewing</h1>
        <p className="mt-6 max-w-[36ch] text-lede text-mist">See a stone live before you decide, on a video call with BALTORO.</p>
        <ol className="mt-10 grid gap-6">
          {STEPS.map((s, i) => (
            <li key={s.t} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
              <span className="data text-gold">{i + 1}</span>
              <span>
                <span className="block text-ivory">{s.t}</span>
                <span className="mt-1 block text-[0.9375rem] text-mist">{s.d}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="min-w-0 lg:col-span-7 lg:col-start-6">
        <ViewingForm stones={stones} />
      </div>
    </div>
  )
}
