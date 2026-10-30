import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import { ButtonLink } from '@/components/ui/Button'

export const metadata: Metadata = { title: 'Confirm your email', robots: { index: false } }

type Props = { searchParams: Promise<{ token?: string }> }

export default async function VerifyPage({ searchParams }: Props) {
  const { token } = await searchParams
  let ok = false
  if (token && /^[A-Za-z0-9]{10,200}$/.test(token)) {
    try {
      const payload = await getPayload({ config: configPromise })
      ok = await payload.verifyEmail({ collection: 'users', token })
    } catch {
      ok = false
    }
  }
  return (
    <>
      <h1 className="text-d3 text-ivory">{ok ? 'Email confirmed' : 'This link did not work'}</h1>
      <p className="mt-4 mb-8 text-mist">
        {ok
          ? 'Thank you. You can now sign in, save stones, and buy with Secure Deal.'
          : 'It may have been used already, or copied only in part. Try signing in; if your email is not confirmed yet, create the account again to get a new link.'}
      </p>
      <ButtonLink href="/account/sign-in">Sign in</ButtonLink>
    </>
  )
}
