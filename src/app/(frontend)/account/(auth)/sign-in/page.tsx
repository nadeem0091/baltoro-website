import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { EmailCodeForm, SignInForm } from '@/components/account/AuthForms'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } }

type Props = { searchParams: Promise<{ next?: string; method?: string }> }

export default async function SignInPage({ searchParams }: Props) {
  const { next, method } = await searchParams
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
      {/* Email code first when coming from the bag: checkout with just an email (E5) */}
      {method === 'code' ? (
        <>
          <EmailCodeForm next={safe} />
          <Divider />
          <details>
            <summary className="cursor-pointer text-[0.9375rem] text-glacier">Sign in with a password instead</summary>
            <div className="mt-6">
              <SignInForm next={safe} />
            </div>
          </details>
        </>
      ) : (
        <>
          <SignInForm next={safe} />
          <Divider />
          <details>
            <summary className="cursor-pointer text-[0.9375rem] text-glacier">No password? Get a code by email</summary>
            <div className="mt-6">
              <EmailCodeForm next={safe} />
            </div>
          </details>
        </>
      )}
    </>
  )
}

function Divider() {
  return (
    <p className="my-8 flex items-center gap-4 text-[0.75rem] tracking-[0.2em] text-mist uppercase" aria-hidden>
      <span className="h-px flex-1 bg-hairline" />
      or
      <span className="h-px flex-1 bg-hairline" />
    </p>
  )
}
