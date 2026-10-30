import type { ReactNode } from 'react'

import { Monogram } from '@/components/brand/Monogram'

/** Calm, centred layout for sign-in and sign-up. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-hidden">
      <div aria-hidden className="contours absolute inset-0 opacity-60" />
      <div className="container-x relative grid min-h-[78svh] place-items-center py-16">
        <div className="w-full max-w-[440px] border border-hairline bg-obsidian/90 p-7 backdrop-blur-sm sm:p-10">
          <Monogram className="mb-8 size-10" />
          {children}
        </div>
      </div>
    </div>
  )
}
