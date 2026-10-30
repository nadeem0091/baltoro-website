'use client'

import { usePathname } from 'next/navigation'

import { Icon } from '@/components/ui/Icon'

/**
 * A quiet, always-available WhatsApp link to BALTORO (never to third-party
 * sellers). Not a pop-up: it sits in the corner from the start. Hidden on
 * stone pages, which carry their own "Ask on WhatsApp" with the SKU, and in
 * the account and checkout flow.
 */
export function WhatsAppButton({ number }: { number: string }) {
  const pathname = usePathname()
  if (/^\/gems\/[^/]+\/[^/]+/.test(pathname) || pathname.startsWith('/account') || pathname.startsWith('/cart')) return null
  const digits = number.replace(/\D/g, '')
  const href = `https://wa.me/${digits}?text=${encodeURIComponent('Hello BALTORO, ')}`
  return (
    <a
      href={href}
      rel="noopener"
      className="fixed end-4 bottom-4 z-30 inline-flex size-12 items-center justify-center border border-hairline bg-obsidian/90 text-glacier backdrop-blur-md transition-colors hover:border-glacier/60 hover:text-ivory sm:end-6 sm:bottom-6"
    >
      <Icon name="whatsapp" size={22} />
      <span className="sr-only">Message BALTORO on WhatsApp</span>
    </a>
  )
}
