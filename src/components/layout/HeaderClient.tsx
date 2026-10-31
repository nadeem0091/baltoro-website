'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { Wordmark } from '@/components/brand/Wordmark'
import { useLenis } from '@/components/motion/SmoothScroll'
import { CurrencyMenu } from '@/components/layout/CurrencyMenu'
import { useSiteState } from '@/components/layout/SiteState'
import { Icon } from '@/components/ui/Icon'
import type { MenuGemType } from '@/lib/queries'
import { cn } from '@/utilities/ui'

export type NavLabels = Record<
  | 'collection'
  | 'sellers'
  | 'trade'
  | 'sell'
  | 'story'
  | 'guide'
  | 'byGem'
  | 'byColor'
  | 'byForm'
  | 'browseAll'
  | 'browseAllNote'
  | 'allStones'
  | 'privateViewing'
  | 'contact'
  | 'menu'
  | 'close'
  | 'search'
  | 'account'
  | 'wishlist'
  | 'cart'
  | 'currency',
  string
>

type Props = {
  brand: string
  currency: string
  gemTypes: MenuGemType[]
  spectrum: { name: string; slug: string; hex: string }[]
  forms: { label: string; slug: string }[]
  whatsapp: string | null
  labels: NavLabels
}

const NAV = [
  { key: 'sellers', href: '/sellers' },
  { key: 'trade', href: '/trade' },
  { key: 'sell', href: '/sell' },
  { key: 'story', href: '/our-story' },
  { key: 'guide', href: '/gem-guide' },
] as const

const linkLabel =
  'relative py-2 text-[0.75rem] font-medium tracking-[0.2em] uppercase text-ivory/85 transition-colors duration-300 hover:text-ivory after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 after:ease-gem hover:after:scale-x-100 aria-[current=page]:text-ivory aria-[current=page]:after:scale-x-100'

const iconButton =
  'inline-flex size-11 items-center justify-center text-ivory/85 transition-colors duration-300 hover:text-gold'

export function HeaderClient({
  brand,
  currency,
  gemTypes,
  spectrum,
  forms,
  whatsapp,
  labels,
}: Props) {
  const pathname = usePathname()
  const overlay = pathname === '/'
  const lenis = useLenis()
  const me = useSiteState()?.me
  const [scrolled, setScrolled] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const megaId = useId()
  const mobileId = useId()
  const megaButton = useRef<HTMLButtonElement>(null)
  const megaPanel = useRef<HTMLDivElement>(null)
  const mobileButton = useRef<HTMLButtonElement>(null)
  const mobileDialog = useRef<HTMLDivElement>(null)
  const hoverTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The menus' contents are built the first time each one opens, not on every page load
  // (about 25 KB of markup per page, Update 02+03 A1); after that they stay, for instant reopening
  const [megaBuilt, setMegaBuilt] = useState(false)
  const [mobileBuilt, setMobileBuilt] = useState(false)
  if (megaOpen && !megaBuilt) setMegaBuilt(true)
  if (mobileOpen && !mobileBuilt) setMobileBuilt(true)

  // Close menus when the route changes
  const [routePath, setRoutePath] = useState(pathname)
  if (pathname !== routePath) {
    setRoutePath(pathname)
    setMegaOpen(false)
    setMobileOpen(false)
  }

  // Mobile menu: lock scroll, focus the dialog, restore focus on close
  useEffect(() => {
    if (!mobileOpen) return
    const button = mobileButton.current
    document.documentElement.style.overflow = 'hidden'
    lenis?.stop()
    mobileDialog.current?.querySelector<HTMLElement>('a, button')?.focus()
    return () => {
      document.documentElement.style.overflow = ''
      lenis?.start()
      button?.focus()
    }
  }, [mobileOpen, lenis])

  const closeAll = useCallback(() => {
    setMegaOpen((open) => {
      if (open) megaButton.current?.focus()
      return false
    })
    setMobileOpen(false)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAll()
    }
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (megaPanel.current?.contains(target) || megaButton.current?.contains(target)) return
      setMegaOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [closeAll])

  const solid = !overlay || scrolled || megaOpen

  // Hover intent for fine pointers; click and keyboard always work
  const hoverOpen = () => {
    if (!window.matchMedia('(hover: hover)').matches) return
    window.clearTimeout(hoverTimer.current)
    hoverTimer.current = window.setTimeout(() => setMegaOpen(true), 120)
  }
  const hoverClose = () => {
    if (!window.matchMedia('(hover: hover)').matches) return
    window.clearTimeout(hoverTimer.current)
    hoverTimer.current = window.setTimeout(() => setMegaOpen(false), 220)
  }

  return (
    <>
      <div
        className={cn(
          'fixed inset-x-0 top-[var(--announce-h)] z-40 transition-[background-color,backdrop-filter,transform,border-color] duration-500 ease-gem',
          'border-b',
          solid
            ? 'border-hairline bg-obsidian/88 backdrop-blur-md'
            : 'border-transparent bg-gradient-to-b from-obsidian/70 to-transparent',
          scrolled && '-translate-y-[var(--announce-h)]',
        )}
      >
        {/* Main bar */}
        <div className="container-x grid h-[var(--bar-h)] grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center gap-1 lg:gap-3">
            <button
              ref={mobileButton}
              type="button"
              className={cn(iconButton, '-ms-3 lg:hidden')}
              aria-expanded={mobileOpen}
              aria-controls={mobileId}
              onClick={() => setMobileOpen(true)}
            >
              <Icon name="menu" />
              <span className="sr-only">{labels.menu}</span>
            </button>
            <Link
              href="/search"
              className={cn(iconButton, '-ms-3 hidden w-auto gap-2.5 px-3 lg:inline-flex')}
            >
              <Icon name="search" size={20} />
              <span className="text-[0.75rem] tracking-[0.2em] uppercase">{labels.search}</span>
            </Link>
            <CurrencyMenu fallback={currency} className="hidden lg:block" />
          </div>

          <Link href="/" className="block px-2 py-3 text-ivory" aria-label={`${brand}, home`}>
            <Wordmark label={brand} className="h-[15px] w-auto sm:h-[17px] lg:h-[19px]" />
          </Link>

          <div className="flex items-center justify-end">
            <Link href="/account/wishlist" className={cn(iconButton, 'hidden sm:inline-flex')}>
              <Icon name="heart" />
              <span className="sr-only">{labels.wishlist}</span>
            </Link>
            <Link
              href={me?.signedIn ? '/account' : '/account/sign-in'}
              className={cn(iconButton, 'relative hidden sm:inline-flex')}
            >
              <Icon name="user" />
              {me?.unread ? (
                <span aria-hidden className="absolute end-2.5 top-2.5 size-1.5 rotate-45 bg-gold" />
              ) : null}
              <span className="sr-only">
                {me?.signedIn ? labels.account : 'Sign in'}
                {me?.unread ? `, ${me.unread} new notifications` : ''}
              </span>
            </Link>
            <Link href="/cart" className={cn(iconButton, 'relative -me-3')}>
              <Icon name="bag" />
              {me?.cartCount ? (
                <span
                  aria-hidden
                  className="data absolute end-1 top-1.5 min-w-4 text-center text-[0.625rem] text-gold"
                >
                  {me.cartCount}
                </span>
              ) : null}
              <span className="sr-only">
                {labels.cart}
                {me?.cartCount
                  ? `, ${me.cartCount} ${me.cartCount === 1 ? 'stone' : 'stones'}`
                  : ''}
              </span>
            </Link>
          </div>
        </div>

        {/* Desktop navigation */}
        <nav
          aria-label="Main"
          className="hidden h-[var(--nav-h)] lg:block"
          onMouseLeave={hoverClose}
        >
          <ul className="flex h-full items-center justify-center gap-10">
            <li onMouseEnter={hoverOpen}>
              <button
                ref={megaButton}
                type="button"
                className={cn(
                  linkLabel,
                  'inline-flex items-center gap-1.5',
                  megaOpen && 'text-ivory after:scale-x-100',
                )}
                aria-expanded={megaOpen}
                aria-controls={megaId}
                onClick={() => setMegaOpen((o) => !o)}
              >
                {labels.collection}
                <Icon
                  name="chevron"
                  size={14}
                  className={cn(
                    'transition-transform duration-500 ease-gem',
                    megaOpen && 'rotate-180',
                  )}
                />
              </button>
            </li>
            {NAV.map((item) => (
              <li key={item.key} onMouseEnter={hoverClose}>
                <Link
                  href={item.href}
                  className={linkLabel}
                  aria-current={
                    pathname === item.href || pathname.startsWith(item.href + '/')
                      ? 'page'
                      : undefined
                  }
                >
                  {labels[item.key]}
                </Link>
              </li>
            ))}
          </ul>

          {/* Mega menu */}
          <div
            ref={megaPanel}
            id={megaId}
            hidden={!megaOpen}
            onMouseEnter={hoverOpen}
            className="absolute inset-x-0 top-full border-y border-hairline bg-basalt"
          >
            {megaBuilt ? (
              <div className="container-x grid grid-cols-12 gap-10 py-12">
                <div className="col-span-5">
                  <p className="label mb-5 text-gold">{labels.byGem}</p>
                  <ul className="grid grid-cols-2 gap-x-8 gap-y-1">
                    {gemTypes.map((g) => (
                      <li key={g.slug}>
                        <Link
                          href={`/gems/${g.slug}`}
                          className="group/gem flex items-center gap-3 py-1.5 font-display text-[1.375rem] leading-tight text-ivory/90 transition-colors hover:text-ivory"
                        >
                          <span
                            aria-hidden
                            className="size-2 rotate-45 transition-transform duration-500 ease-gem group-hover/gem:scale-150"
                            style={{ background: g.color }}
                          />
                          {g.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="col-span-3">
                  <p className="label mb-5 text-gold">{labels.byForm}</p>
                  <ul className="grid gap-1">
                    {forms.map((f) => (
                      <li key={f.slug}>
                        <Link
                          href={`/form/${f.slug}`}
                          className="block py-1.5 text-[0.9375rem] text-mist transition-colors hover:text-ivory"
                        >
                          {f.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="col-span-4">
                  <p className="label mb-5 text-gold">{labels.byColor}</p>
                  <ul className="flex h-24 gap-1" aria-label={labels.byColor}>
                    {spectrum.map((c) => (
                      <li key={c.slug} className="flex-1">
                        <Link
                          href={`/color/${c.slug}`}
                          className="group/hue relative block h-full origin-bottom transition-transform duration-500 ease-gem hover:scale-y-[1.08] focus-visible:scale-y-[1.08]"
                          style={{
                            background: `linear-gradient(to top, ${c.hex}, color-mix(in oklab, ${c.hex} 55%, #f3eee5))`,
                          }}
                        >
                          <span className="sr-only">{c.name}</span>
                          <span
                            aria-hidden
                            className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 text-[0.6875rem] whitespace-nowrap text-mist opacity-0 transition-opacity group-hover/hue:opacity-100 group-focus-visible/hue:opacity-100"
                          >
                            {c.name}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/collection"
                    className="mt-12 flex items-center justify-between gap-6 border-t border-hairline pt-5 text-ivory transition-colors hover:text-gold"
                  >
                    <span>
                      <span className="block font-display text-[1.6rem] leading-tight">
                        {labels.browseAll}
                      </span>
                      <span className="mt-1 block text-[0.875rem] text-mist">
                        {labels.browseAllNote}
                      </span>
                    </span>
                    <Icon name="arrow" />
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </nav>
      </div>

      {/* Mobile full-screen menu */}
      <div
        ref={mobileDialog}
        id={mobileId}
        role="dialog"
        aria-modal="true"
        aria-label={labels.menu}
        hidden={!mobileOpen}
        className="contours fixed inset-0 z-50 overflow-y-auto bg-obsidian lg:hidden"
        data-lenis-prevent
      >
        {mobileBuilt ? (
          <>
            <div className="container-x grid h-[var(--bar-h)] grid-cols-[1fr_auto_1fr] items-center border-b border-hairline">
              <button
                type="button"
                className={cn(iconButton, '-ms-3')}
                onClick={() => setMobileOpen(false)}
              >
                <Icon name="close" />
                <span className="sr-only">{labels.close}</span>
              </button>
              <Link href="/" className="block px-2 py-3 text-ivory" aria-label={`${brand}, home`}>
                <Wordmark label={brand} className="h-[15px] w-auto" />
              </Link>
              <span />
            </div>
            <nav aria-label="Main" className="container-x pt-8 pb-16">
              <details className="group border-b border-hairline">
                <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-display text-[2.25rem] leading-none font-light text-ivory [&::-webkit-details-marker]:hidden">
                  {labels.collection}
                  <Icon
                    name="chevron"
                    className="transition-transform duration-500 group-open:rotate-180"
                  />
                </summary>
                <div className="grid gap-8 pt-2 pb-8">
                  <Link href="/collection" className="label text-gold">
                    {labels.allStones}
                  </Link>
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                    {gemTypes.map((g) => (
                      <li key={g.slug}>
                        <Link
                          href={`/gems/${g.slug}`}
                          className="flex items-center gap-2.5 text-[1.0625rem] text-ivory/90"
                        >
                          <span
                            aria-hidden
                            className="size-1.5 rotate-45"
                            style={{ background: g.color }}
                          />
                          {g.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem] text-mist">
                    {forms.map((f) => (
                      <li key={f.slug}>
                        <Link href={`/form/${f.slug}`}>{f.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
              <ul>
                {NAV.map((item) => (
                  <li key={item.key} className="border-b border-hairline">
                    <Link
                      href={item.href}
                      className="block py-4 font-display text-[2.25rem] leading-none font-light text-ivory"
                    >
                      {labels[item.key]}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 text-[0.9375rem] text-mist">
                <li>
                  <Link href="/search" className="inline-flex items-center gap-2.5">
                    <Icon name="search" size={18} /> {labels.search}
                  </Link>
                </li>
                <li>
                  <Link
                    href={me?.signedIn ? '/account' : '/account/sign-in'}
                    className="inline-flex items-center gap-2.5"
                  >
                    <Icon name="user" size={18} /> {labels.account}
                  </Link>
                </li>
                <li>
                  <Link href="/account/wishlist" className="inline-flex items-center gap-2.5">
                    <Icon name="heart" size={18} /> {labels.wishlist}
                  </Link>
                </li>
                <li>
                  <CurrencyMenu fallback={currency} />
                </li>
                <li>
                  <Link href="/private-viewing">{labels.privateViewing}</Link>
                </li>
                <li>
                  <Link href="/contact">{labels.contact}</Link>
                </li>
                {whatsapp ? (
                  <li className="col-span-2">
                    <a
                      href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                      className="inline-flex items-center gap-2.5 text-glacier"
                      rel="noopener"
                    >
                      <Icon name="whatsapp" size={18} /> WhatsApp
                    </a>
                  </li>
                ) : null}
              </ul>
            </nav>
          </>
        ) : null}
      </div>
    </>
  )
}
