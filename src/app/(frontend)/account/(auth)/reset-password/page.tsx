import type { Metadata } from 'next'
import Link from 'next/link'

import { ResetPasswordForm } from '@/components/account/AuthForms'

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false } }

type Props = { searchParams: Promise<{ token?: string }> }

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams
  return (
    <>
      <h1 className="text-d3 text-ivory">Choose a new password</h1>
      {token ? (
        <div className="mt-8">
          <ResetPasswordForm token={token} />
        </div>
      ) : (
        <p className="mt-4 text-mist">
          This link is incomplete.{' '}
          <Link href="/account/forgot-password" className="text-glacier underline-offset-4 hover:underline">
            Ask for a new one
          </Link>
          .
        </p>
      )}
    </>
  )
}
