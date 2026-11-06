import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

export type OriginLink = { id: number; slug: string; name: string; parent: number | null }

/** Approved origins with their parent, for "a country includes its regions and localities". */
export const getOriginLinks = unstable_cache(
  async (): Promise<OriginLink[]> => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'origins',
      overrideAccess: false,
      depth: 0,
      limit: 5000,
      pagination: false,
      select: { slug: true, name: true, parent: true },
    })
    return res.docs.map((o) => ({
      id: o.id,
      slug: o.slug as string,
      name: o.name,
      parent: (typeof o.parent === 'object' ? o.parent?.id : o.parent) ?? null,
    }))
  },
  ['origin-links'],
  { tags: ['origins'], revalidate: 3600 },
)

/** A place and every place beneath it: "pakistan" → pakistan, gilgit-baltistan, hunza, … */
export function expandOriginSlugs(links: OriginLink[], slugs: string[]): string[] {
  if (!slugs.length) return slugs
  const kids = new Map<number, OriginLink[]>()
  for (const l of links) if (l.parent) kids.set(l.parent, [...(kids.get(l.parent) ?? []), l])
  const out = new Set<string>(slugs)
  const walk = (id: number, depth: number) => {
    if (depth > 6) return
    for (const c of kids.get(id) ?? []) {
      out.add(c.slug)
      walk(c.id, depth + 1)
    }
  }
  for (const s of slugs) {
    const node = links.find((l) => l.slug === s)
    if (node) walk(node.id, 0)
  }
  return [...out]
}

/** The places above one, nearest last: [Pakistan, Gilgit-Baltistan] for Hunza. */
export function originAncestors(links: OriginLink[], slug: string): OriginLink[] {
  const byId = new Map(links.map((l) => [l.id, l]))
  const out: OriginLink[] = []
  let cur = links.find((l) => l.slug === slug)?.parent ?? null
  for (let i = 0; cur && i < 6; i++) {
    const p = byId.get(cur)
    if (!p) break
    out.unshift(p)
    cur = p.parent
  }
  return out
}
