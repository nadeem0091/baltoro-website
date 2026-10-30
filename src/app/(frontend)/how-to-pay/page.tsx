import type { Metadata } from 'next'
import Link from 'next/link'

import { getPublicMarketplaceFacts, getSiteSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'How to pay',
  description: 'How to pay BALTORO for your stones, and what happens after.',
  alternates: { canonical: '/how-to-pay' },
}

export default async function HowToPayPage() {
  const [settings, facts] = await Promise.all([getSiteSettings(), getPublicMarketplaceFacts()])
  return (
    <div className="surface-ivory">
      <div className="container-x grid gap-12 py-20 lg:grid-cols-12 lg:py-28">
        <header className="lg:col-span-4">
          <h1 className="text-d1 text-ink">How to pay</h1>
          <p className="mt-6 max-w-[34ch] text-lede text-ink-soft">
            You always pay BALTORO, never a seller directly. We hold the payment until you accept your stone.
          </p>
        </header>
        <div className="grid gap-12 lg:col-span-7 lg:col-start-6">
          <section>
            <h2 className="text-d3 text-ink">Payment methods</h2>
            <div className="mt-5 text-[1.0625rem] whitespace-pre-line text-ink">
              {settings.paymentMethods || (
                <span className="block border border-dashed border-gold-deep/60 p-4 text-gold-deep italic">
                  [OWNER: add your payment methods in Site Settings → Buying: bank wire / SWIFT, Payoneer, local bank transfer,
                  JazzCash or Easypaisa, with the exact details buyers should use.]
                </span>
              )}
            </div>
          </section>
          <section>
            <h2 className="text-d3 text-ink">Step by step</h2>
            <ol className="mt-5 grid gap-4 text-ink-soft">
              <li>
                <span className="text-ink">1. Place your order.</span> The stones are reserved for you for{' '}
                {/* reservation hours are a public, owner-set rule */}
                the time shown on your order.
              </li>
              <li>
                <span className="text-ink">2. Pay</span> using one of the methods above, with your order number as the reference.
              </li>
              <li>
                <span className="text-ink">3. Upload the receipt</span> on your order page. We confirm as soon as the money arrives.
              </li>
              <li>
                <span className="text-ink">4. We ship, insured.</span> After delivery you have {facts.inspectionDays} days to accept
                the stone or report a problem.
              </li>
            </ol>
          </section>
          <p className="text-[0.9375rem] text-ink-soft">
            Questions? See{' '}
            <Link href="/secure-deal" className="text-gold-deep underline underline-offset-4">
              Secure Deal
            </Link>{' '}
            or{' '}
            <Link href="/contact" className="text-gold-deep underline underline-offset-4">
              contact us
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
