import type { Metadata } from 'next'
import Link from 'next/link'

import { ContactForm } from '@/components/inbox/InboxForms'
import { getSiteSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Write to BALTORO about a stone, an order, trade or selling. WhatsApp, email, phone and our address.',
  alternates: { canonical: '/contact' },
}

type Props = { searchParams: Promise<{ subject?: string; stone?: string }> }

export default async function ContactPage({ searchParams }: Props) {
  const [settings, sp] = await Promise.all([getSiteSettings(), searchParams])
  const stone = /^[A-Z0-9-]{3,40}$/i.test(sp.stone ?? '') ? sp.stone!.toUpperCase() : ''
  const channels = [
    settings.whatsapp ? { label: 'WhatsApp', value: `+${settings.whatsapp.replace(/\D/g, '')}`, href: `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}` } : null,
    settings.email ? { label: 'Email', value: settings.email, href: `mailto:${settings.email}` } : null,
    settings.phone ? { label: 'Phone', value: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, '')}` } : null,
  ].filter((c): c is { label: string; value: string; href: string } => c !== null)

  return (
    <div className="container-x grid gap-14 pt-12 pb-24 lg:grid-cols-12 lg:pt-20">
      <div className="lg:col-span-4">
        <h1 className="text-d1 text-ivory">Contact</h1>
        <p className="mt-6 max-w-[36ch] text-lede text-mist">Ask about a stone, an order, trade or selling. We read every message.</p>
        <dl className="mt-10 grid gap-6">
          {channels.map((c) => (
            <div key={c.label}>
              <dt className="label text-mist">{c.label}</dt>
              <dd className="mt-1">
                <a href={c.href} className="data text-ivory hover:text-gold" {...(c.label === 'WhatsApp' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {c.value}
                </a>
              </dd>
            </div>
          ))}
          {settings.address ? (
            <div>
              <dt className="label text-mist">Address</dt>
              <dd className="mt-1 whitespace-pre-line text-ivory">{settings.address}</dd>
            </div>
          ) : null}
        </dl>
        {!channels.length && !settings.address ? <p className="mt-2 text-[0.9375rem] text-mist-dim italic">Contact details: add in Site Settings.</p> : null}
        <p className="mt-10 max-w-[36ch] text-[0.9375rem] text-mist">
          Want to see stones live?{' '}
          <Link href="/private-viewing" className="text-glacier underline-offset-4 hover:underline">
            Book a private viewing
          </Link>
          .
        </p>
      </div>
      <div className="min-w-0 lg:col-span-7 lg:col-start-6">
        <ContactForm subject={sp.subject ?? ''} stone={stone} />
      </div>
    </div>
  )
}
