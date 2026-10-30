'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/utilities/ui'

/** Tabs across the top of the seller area. Scrolls sideways on phones. */
export function SellingNav({ items, label }: { items: { href: string; label: string; badge?: number }[]; label: string }) {
  const path = usePathname()
  const active = (href: string) => (href === '/account/selling' ? path === href : path.startsWith(href))
  return (
    <nav aria-label={label} className="-mx-4 mb-10 border-b border-hairline px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-1 overflow-x-auto" data-lenis-prevent>
        {items.map((i) => (
          <li key={i.href} className="shrink-0">
            <Link
              href={i.href}
              aria-current={active(i.href) ? 'page' : undefined}
              className={cn(
                'relative flex min-h-12 items-center gap-2 px-3 text-[0.9375rem] whitespace-nowrap text-mist hover:text-ivory',
                'aria-[current=page]:text-ivory aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:-bottom-px aria-[current=page]:after:h-px aria-[current=page]:after:bg-gold',
              )}
            >
              {i.label}
              {i.badge ? <span className="data text-[0.75rem] text-gold">{i.badge}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
