import type { Metadata } from 'next'
import Link from 'next/link'

import { SignUpForm } from '@/components/account/AuthForms'

export const metadata: Metadata = { title: 'Create an account', robots: { index: false } }

export default function SignUpPage() {
  return (
    <>
      <h1 className="text-d3 text-ivory">Create an account</h1>
      <p className="mt-3 mb-8 text-mist">
        Free, and needed to buy, make offers and message sellers. Already have one?{' '}
        <Link href="/account/sign-in" className="text-glacier underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
      <SignUpForm />
    </>
  )
}
