import { parseCite } from '@/domain/guide'

/**
 * Footnote marks for a fact: small linked numbers to the guide's source list.
 * Keys that are not in the list are dropped quietly (the admin refuses them on save).
 */
export function Cite({ cite, numbers }: { cite: string | null | undefined; numbers: Map<string, number> }) {
  const ns = [...new Set(parseCite(cite).map((k) => numbers.get(k)).filter((n): n is number => typeof n === 'number'))].sort((a, b) => a - b)
  if (!ns.length) return null
  // Runs of three or more collapse to "4–9"; each end stays a link to its source
  const groups: number[][] = []
  for (const n of ns) {
    const last = groups[groups.length - 1]
    if (last && n === last[last.length - 1] + 1) last.push(n)
    else groups.push([n])
  }
  const link = (n: number) => (
    <a href={`#source-${n}`} className="no-underline hover:underline" aria-label={`Source ${n}`}>
      {n}
    </a>
  )
  return (
    <sup className="data ms-0.5 text-[0.68em] leading-none text-[var(--gold-deep)]">
      {groups.map((g, i) => (
        <span key={g[0]}>
          {i ? ',' : ''}
          {g.length >= 3 ? (
            <>
              {link(g[0])}–{link(g[g.length - 1])}
            </>
          ) : (
            g.map((n, j) => (
              <span key={n}>
                {j ? ',' : ''}
                {link(n)}
              </span>
            ))
          )}
        </span>
      ))}
    </sup>
  )
}
