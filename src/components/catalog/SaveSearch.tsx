'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'

import { saveSearch } from '@/app/(frontend)/actions/account'
import { useSiteState } from '@/components/layout/SiteState'
import { FormMessage, Submit } from '@/components/ui/Form'
import { idle } from '@/lib/forms'

/** "Tell me when a matching stone is listed" (spec 9.2). */
export function SaveSearch({
  query,
  suggestedName,
  path,
  label = 'Save this search',
}: {
  query: string
  suggestedName: string
  path: string
  /** Button text, e.g. "Notify me when one is listed" on an empty type page */
  label?: string
}) {
  const me = useSiteState()?.me
  const [open, setOpen] = useState(false)
  const [state, action] = useActionState(saveSearch, idle)

  if (!me?.signedIn) {
    return (
      <Link href={`/account/sign-in?next=${encodeURIComponent(path)}`} className="text-[0.875rem] text-glacier underline-offset-4 hover:underline">
        {label}
      </Link>
    )
  }
  if (state.status === 'ok') return <p role="status" className="text-[0.875rem] text-success">{state.message}</p>
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-[0.875rem] text-glacier underline-offset-4 hover:underline">
        {label}
      </button>
    )
  }
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="query" value={query} />
      <label className="grid gap-1 text-[0.8125rem] text-mist">
        Name
        <input
          name="name"
          defaultValue={suggestedName}
          maxLength={80}
          className="h-11 w-64 border border-graphite bg-obsidian px-3 text-[0.9375rem] text-ivory focus:border-gold focus:outline-none"
        />
      </label>
      <Submit pendingLabel="Saving…" variant="secondary">
        Save and alert me
      </Submit>
      <FormMessage state={state} />
    </form>
  )
}
