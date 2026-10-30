import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

import { signOut } from '@/app/(frontend)/actions/account'
import { currentUser } from '@/lib/security'

const NAV = [
  { href: '/account', label: 'Overview' },
  { href: '/account/orders', label: 'Orders' },
  { href: '/account/wishlist', label: 'Wishlist' },
  { href: '/account/searches', label: 'Saved searches' },
  { href: '/account/notifications', label: 'Notifications' },
  { href: '/account/settings', label: 'Settings & addresses' },
]

/** Buyer area (spec 9.2): calm, functional, larger tap targets. */
export default async function AccountLayout({ children }: { children: ReactNode }) {
  const user = await currentUser()
  if (!user) redirect('/account/sign-in?next=/account')

  return (
    <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-10 pt-10 pb-24 lg:grid-cols-12 lg:gap-14 lg:pt-16">
      <aside className="lg:col-span-3">
        <p className="label text-mist">Your account</p>
        <p className="mt-2 font-display text-[1.75rem] leading-tight text-ivory">{user.name}</p>
        <nav aria-label="Account" className="mt-8">
          <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible">
            {NAV.map((n) => (
              <li key={n.href} className="shrink-0">
                <Link
                  href={n.href}
                  className="block border-b border-transparent px-3 py-3 text-[0.9375rem] whitespace-nowrap text-mist hover:text-ivory lg:border-hairline lg:px-0"
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="shrink-0">
              <Link href="/sell" className="block px-3 py-3 text-[0.9375rem] whitespace-nowrap text-glacier lg:px-0">
                Start selling
              </Link>
            </li>
          </ul>
        </nav>
        <form action={signOut} className="mt-6">
          <button type="submit" className="text-[0.875rem] text-mist underline-offset-4 hover:text-ivory hover:underline">
            Sign out
          </button>
        </form>
      </aside>
      <div className="min-w-0 lg:col-span-9">{children}</div>
    </div>
  )
}
