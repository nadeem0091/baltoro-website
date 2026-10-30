import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { SignInForm } from '@/components/account/AuthForms'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } }

type Props = { searchParams: Promise<{ next?: string }> }

export default async function SignInPage({ searchParams }: Props) {
  const { next } = await searchParams
  const safe = next && next.startsWith('/') && !next.startsWith('//') ? next : '/account'
  if (await currentUser()) redirect(safe)
  return (
    <>
      <h1 className="text-d3 text-ivory">Sign in</h1>
      <p className="mt-3 mb-8 text-mist">
        New to BALTORO?{' '}
        <Link href="/account/sign-up" className="text-glacier underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
      <SignInForm next={safe} />
    </>
  )
}
