'use client'

import { useRouter } from 'next/navigation'
import { createContext, useCallback, useContext, useTransition, type ReactNode } from 'react'

import type { CatalogFilters, FixedFilter } from '@/lib/catalog/filters'
import { toQueryString } from '@/lib/catalog/filters'
import { cn } from '@/utilities/ui'

type Ctx = {
  filters: CatalogFilters
  fixed: FixedFilter
  basePath: string
  pending: boolean
  /** Applies a change and puts it in the URL; always returns to page 1 unless page is given. */
  update: (change: Partial<CatalogFilters>) => void
}

const CatalogContext = createContext<Ctx | null>(null)

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider')
  return ctx
}

export function CatalogProvider({
  filters,
  fixed,
  basePath,
  children,
}: {
  filters: CatalogFilters
  fixed: FixedFilter
  basePath: string
  children: ReactNode
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const update = useCallback(
    (change: Partial<CatalogFilters>) => {
      const next = { ...filters, page: 1, ...change }
      startTransition(() => {
        router.push(basePath + toQueryString(next, {}, fixed), { scroll: false })
      })
    },
    [filters, fixed, basePath, router],
  )

  return (
    <CatalogContext.Provider value={{ filters, fixed, basePath, pending, update }}>{children}</CatalogContext.Provider>
  )
}

/** Dims the results while new ones load, without hiding them. */
export function PendingResults({ children }: { children: ReactNode }) {
  const { pending } = useCatalog()
  return (
    <div
      aria-busy={pending}
      className={cn('transition-opacity duration-300', pending && 'pointer-events-none opacity-45')}
    >
      {children}
    </div>
  )
}
