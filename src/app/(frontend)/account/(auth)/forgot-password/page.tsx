import type { Metadata } from 'next'

import { ForgotPasswordForm } from '@/components/account/AuthForms'

export const metadata: Metadata = { title: 'Reset your password', robots: { index: false } }

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-d3 text-ivory">Reset your password</h1>
      <p className="mt-3 mb-8 text-mist">We will email you a link to choose a new one.</p>
      <ForgotPasswordForm />
    </>
  )
}
