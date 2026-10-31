import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import type { ReactNode } from 'react'

type Messages = Awaited<ReturnType<typeof getMessages>>

/**
 * Hands client components only the message sections they use (Update 02+03 A1).
 * The whole file is ~25 KB; public pages need almost none of it, so each area
 * wraps its own client forms: the account area, the Sell form.
 */
export async function ClientMessages({ sections, children }: { sections: string[]; children: ReactNode }) {
  const all = (await getMessages()) as Record<string, Messages[string]>
  const messages = Object.fromEntries(sections.filter((s) => s in all).map((s) => [s, all[s]]))
  return <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>
}
