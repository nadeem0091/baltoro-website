import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

import { signOut } from '@/app/(frontend)/actions/account'
import { ClientMessages } from '@/i18n/ClientMessages'
import { currentUser } from '@/lib/security'

/** Buyer area (spec 9.2): calm, functional, larger tap targets. */
export default async function AccountLayout({ children }: { children: ReactNode }) {
  const user = await currentUser()
  if (!user) redirect('/account/sign-in?next=/account')
  const t = await getTranslations('account.nav')
  const isSeller = Boolean(user.roles?.includes('seller'))
  const isTrade = Boolean(user.roles?.includes('trade'))

  const nav = [
    { href: '/account', label: t('overview') },
    { href: '/account/orders', label: t('orders') },
    { href: '/account/messages', label: t('messages') },
    { href: '/account/offers', label: t('offers') },
    ...(isTrade || isSeller ? [{ href: '/account/quotes', label: t('quotes') }] : []),
    ...(isTrade ? [{ href: '/trade/catalog', label: t('tradeCatalog') }] : []),
    { href: '/account/wishlist', label: t('wishlist') },
    { href: '/account/searches', label: t('searches') },
    { href: '/account/notifications', label: t('notifications') },
    { href: '/account/settings', label: t('settings') },
  ]

  return (
    <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-10 pt-10 pb-24 lg:grid-cols-12 lg:gap-14 lg:pt-16">
      <aside className="lg:col-span-3">
        <p className="label text-mist">{t('yourAccount')}</p>
        <p className="mt-2 font-display text-[1.75rem] leading-tight text-ivory">{user.name}</p>
        <nav aria-label={t('label')} className="mt-8">
          <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible">
            {nav.map((n) => (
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
              <Link href={isSeller ? '/account/selling' : '/account/selling/apply'} className="block px-3 py-3 text-[0.9375rem] whitespace-nowrap text-glacier lg:px-0">
                {isSeller ? t('sellerArea') : t('startSelling')}
              </Link>
            </li>
          </ul>
        </nav>
        <form action={signOut} className="mt-6">
          <button type="submit" className="text-[0.875rem] text-mist underline-offset-4 hover:text-ivory hover:underline">
            {t('signOut')}
          </button>
        </form>
      </aside>
      <div className="min-w-0 lg:col-span-9">
        <ClientMessages sections={['common', 'account', 'stone', 'market', 'selling']}>{children}</ClientMessages>
      </div>
    </div>
  )
}
