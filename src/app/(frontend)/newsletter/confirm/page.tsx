import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import { ButtonLink } from '@/components/ui/Button'

export const metadata: Metadata = { title: 'Newsletter', robots: { index: false } }

type Props = { searchParams: Promise<{ token?: string }> }

export default async function ConfirmNewsletter({ searchParams }: Props) {
  const { token } = await searchParams
  let ok = false
  if (token && /^[A-Za-z0-9_-]{20,64}$/.test(token)) {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.update({
      collection: 'subscribers',
      where: { token: { equals: token } },
      data: { status: 'subscribed', confirmedAt: new Date().toISOString(), token: null },
      overrideAccess: true,
    })
    ok = res.docs.length === 1
  }
  return (
    <div className="container-x grid min-h-[60svh] content-center justify-items-start gap-6 py-24">
      <h1 className="text-d2 text-ivory">{ok ? 'You are on the list' : 'This link did not work'}</h1>
      <p className="max-w-[48ch] text-lede text-mist">
        {ok
          ? 'We will email you when new stones arrive. You can unsubscribe from any of those emails.'
          : 'It may have been used already. You can sign up again from the home page.'}
      </p>
      <ButtonLink href="/collection">Explore the Collection</ButtonLink>
    </div>
  )
}
