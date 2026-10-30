'use client'

import Link from 'next/link'
import { useActionState } from 'react'

import { forgotPassword, resetPassword, signIn, signUp } from '@/app/(frontend)/actions/account'
import { Checkbox, Field, FormMessage, Submit, Turnstile } from '@/components/ui/Form'
import { idle } from '@/lib/forms'

export function SignInForm({ next }: { next: string }) {
  const [state, action] = useActionState(signIn, idle)
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="next" value={next} />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <FormMessage state={state} />
      <Submit pendingLabel="Signing in…">Sign in</Submit>
      <p className="text-[0.875rem] text-mist">
        <Link href="/account/forgot-password" className="text-glacier underline-offset-4 hover:underline">
          Forgot your password?
        </Link>
      </p>
    </form>
  )
}

export function SignUpForm() {
  const [state, action] = useActionState(signUp, idle)
  if (state.status === 'ok') {
    return (
      <div role="status" className="grid gap-4">
        <p className="font-display text-[1.75rem] leading-tight text-ivory">Check your inbox</p>
        <p className="text-mist">{state.message} The link works for 24 hours.</p>
      </div>
    )
  }
  return (
    <form action={action} className="grid gap-5">
      <Field label="Your name" name="name" autoComplete="name" required />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={10} required hint="At least 10 characters." />
      <Checkbox
        name="terms"
        required
        label={
          <>
            I accept the{' '}
            <Link href="/policies/terms" className="text-glacier underline-offset-4 hover:underline">
              terms
            </Link>{' '}
            and the{' '}
            <Link href="/policies/privacy" className="text-glacier underline-offset-4 hover:underline">
              privacy policy
            </Link>
            .
          </>
        }
      />
      <Turnstile />
      <FormMessage state={state} />
      <Submit pendingLabel="Creating your account…">Create account</Submit>
    </form>
  )
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPassword, idle)
  if (state.status === 'ok') return <p role="status" className="text-ivory">{state.message}</p>
  return (
    <form action={action} className="grid gap-5">
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Turnstile />
      <FormMessage state={state} />
      <Submit pendingLabel="Sending…">Send reset link</Submit>
    </form>
  )
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, idle)
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="token" value={token} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={10} required hint="At least 10 characters." />
      <FormMessage state={state} />
      <Submit pendingLabel="Saving…">Save new password</Submit>
    </form>
  )
}
