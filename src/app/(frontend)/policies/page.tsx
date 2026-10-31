import type { Metadata } from 'next'
import Link from 'next/link'

import { getPolicies } from '@/lib/policies'

export const metadata: Metadata = {
  title: 'Policies',
  description: 'How buying and selling on BALTORO works: Secure Deal, shipping, returns, authenticity, fees and the marketplace rules.',
  alternates: { canonical: '/policies' },
}

export const revalidate = 3600

const GROUPS = [
  { key: 'buying', title: 'Buying' },
  { key: 'marketplace', title: 'Marketplace' },
  { key: 'legal', title: 'Legal' },
] as const

export default async function PoliciesPage() {
  const policies = await getPolicies()
  return (
    <div className="surface-ivory">
      <div className="container-x pt-14 pb-24 lg:pt-20">
        <h1 className="border-b border-[var(--ink)]/15 pb-10 font-display text-[clamp(3rem,2rem+4vw,5.5rem)] leading-[0.95] text-[var(--ink)]">Policies</h1>
        <div className="grid gap-14 pt-12">
          {GROUPS.map((g) => {
            const list = policies.filter((p) => p.group === g.key)
            if (!list.length) return null
            return (
              <section key={g.key} aria-labelledby={`pg-${g.key}`} className="grid gap-6 lg:grid-cols-12">
                <h2 id={`pg-${g.key}`} className="font-display text-[2rem] leading-tight text-[var(--ink)] lg:col-span-3">
                  {g.title}
                </h2>
                <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-9">
                  {list.map((p) => (
                    <li key={p.slug} className="border-t border-[var(--ink)]/15 py-5">
                      <Link href={`/policies/${p.slug}`} className="group block">
                        <span className="text-[1.125rem] text-[var(--ink)] group-hover:text-[var(--gold-deep)]">{p.title}</span>
                        {p.summary ? <span className="mt-1 block text-[0.9375rem] text-[var(--ink-soft)]">{p.summary}</span> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}
