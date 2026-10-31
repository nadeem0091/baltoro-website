import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Prose } from '@/components/reading/Prose'
import { getPolicies, getPolicyValues } from '@/lib/policies'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 3600

export async function generateStaticParams() {
  return (await getPolicies()).map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = (await getPolicies()).find((x) => x.slug === slug)
  if (!p) return {}
  return {
    title: p.title,
    description: p.summary ?? undefined,
    alternates: { canonical: `/policies/${p.slug}` },
    // Drafts are shown (links must work) but not indexed until reviewed
    robots: p.draft ? { index: false, follow: true } : undefined,
  }
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params
  const [policies, values] = await Promise.all([getPolicies(), getPolicyValues()])
  const p = policies.find((x) => x.slug === slug)
  if (!p) notFound()
  const related = policies.filter((x) => x.group === p.group && x.slug !== p.slug)
  const updated = new Date(p.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <article className="surface-ivory">
      <div className="container-x grid gap-12 pt-14 pb-24 lg:grid-cols-12 lg:pt-20">
        <header className="lg:col-span-4">
          <Link href="/policies" className="text-[0.875rem] text-[var(--gold-deep)] underline-offset-4 hover:underline">
            Policies
          </Link>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,1.8rem+3vw,4.25rem)] leading-[1] text-[var(--ink)]">{p.title}</h1>
          <p className="mt-5 text-[0.875rem] text-[var(--ink-soft)]">Last updated {updated}</p>
          {p.draft ? (
            <p className="mt-6 max-w-[34ch] border-s-2 border-[var(--gold-deep)] ps-4 text-[0.9375rem] text-[var(--ink)]">
              This policy is a draft and is being reviewed. It may change. Questions?{' '}
              <Link href="/contact" className="text-[var(--gold-deep)] underline underline-offset-4">
                Contact us
              </Link>
              .
            </p>
          ) : null}
          {related.length ? (
            <nav aria-label="Related policies" className="mt-10 hidden lg:block">
              <ul className="grid gap-2 text-[0.9375rem]">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/policies/${r.slug}`} className="text-[var(--ink-soft)] hover:text-[var(--gold-deep)]">
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </header>
        <div className="max-w-[68ch] lg:col-span-7 lg:col-start-6">
          {p.summary ? <p className="font-display text-[1.75rem] leading-snug text-[var(--ink)]">{p.summary}</p> : null}
          <Prose text={p.body} values={values} className="mt-6 text-[var(--ink)]" headingClass="mt-12 mb-3 font-display text-[1.75rem] leading-tight text-[var(--ink)]" />
        </div>
      </div>
    </article>
  )
}
