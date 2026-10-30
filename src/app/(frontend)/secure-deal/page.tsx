import type { Metadata } from 'next'
import Link from 'next/link'

import { ButtonLink } from '@/components/ui/Button'
import { getPublicMarketplaceFacts } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Secure Deal buyer protection',
  description: 'Pay BALTORO, not the seller. The seller is paid only after you accept the stone.',
  alternates: { canonical: '/secure-deal' },
}

export default async function SecureDealPage() {
  const facts = await getPublicMarketplaceFacts()
  const steps = [
    {
      title: 'You pay BALTORO',
      body: 'Never the seller. Your payment stays with BALTORO until the deal is done. The stones are reserved for you while you pay.',
    },
    {
      title: 'The stone is shipped, insured',
      body: 'Only after your payment is confirmed. Stones from other sellers come to BALTORO first by default, are checked against their listing, and travel on to you insured.',
    },
    {
      title: `You have ${facts.inspectionDays} days to inspect`,
      body: 'The clock starts at delivery, not in transit. Examine the stone or have it tested by a lab. Accept it, or report a problem.',
    },
    {
      title: 'Then the seller is paid',
      body: 'Only when you accept, or when the inspection period ends without a report. If you report a problem, BALTORO steps in and nothing is paid out until it is resolved.',
    },
  ]
  return (
    <div className="container-x py-20 lg:py-28">
      <header className="max-w-[48rem]">
        <h1 className="text-d1 text-ivory">Secure Deal</h1>
        <p className="mt-6 text-lede text-mist">
          Pay BALTORO, not the seller. The seller is paid only after you accept the stone.
        </p>
      </header>
      <ol className="mt-16 grid gap-x-12 gap-y-14 md:grid-cols-2">
        {steps.map((s, i) => (
          <li key={s.title} className="grid grid-cols-[auto_1fr] gap-6 border-t border-hairline pt-6">
            <span aria-hidden className="font-display text-[4rem] leading-[0.8] font-light text-gold">
              {i + 1}
            </span>
            <div>
              <h2 className="font-display text-[1.75rem] leading-tight text-ivory">{s.title}</h2>
              <p className="mt-3 max-w-[44ch] text-mist">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <section className="mt-20 grid gap-6 border-t border-hairline pt-12 md:grid-cols-2">
        <div>
          <h2 className="text-d3 text-ivory">If something is wrong</h2>
          <p className="mt-4 max-w-[46ch] text-mist">
            Report it from your order page before the inspection period ends, with photos or video. We mediate. The outcome
            can be a refund once the stone is back with us in the same condition, a partial refund, or release to the seller.
            The full terms are in our{' '}
            <Link href="/policies/buyer-protection" className="text-glacier underline-offset-4 hover:underline">
              buyer protection policy
            </Link>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-3 md:justify-end">
          <ButtonLink href="/collection">Explore the Collection</ButtonLink>
          <ButtonLink href="/how-to-pay" variant="secondary">
            How to pay
          </ButtonLink>
        </div>
      </section>
    </div>
  )
}
