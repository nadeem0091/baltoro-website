/**
 * Reads a search like "unheated pink stone from pakistan 3-5 ct" into catalog filters
 * (Update 02+03 E4). Pure: the vocabulary (gem names and trade names, colors and their
 * synonyms, shades, places and their spellings, treatments) comes from the database.
 * Whatever is not understood stays as free text.
 */
export type Term = { slug: string; label: string; names: string[] }
export type Vocabulary = {
  gems: Term[]
  colors: Term[]
  shades: Term[]
  origins: Term[]
  treatments: Term[]
}

export type Understood = { kind: 'gem' | 'color' | 'shade' | 'origin' | 'treatment' | 'untreated' | 'carats'; label: string; slug?: string }

export type ParsedQuery = {
  gem: string[]
  color: string[]
  shade: string[]
  origin: string[]
  treatment: string[]
  untreated: boolean
  ctMin: number | null
  ctMax: number | null
  /** The words left over, searched as free text */
  rest: string
  understood: Understood[]
}

/** Words that say nothing about which stone (spec E4), plus a few joining words. */
const FILLER = new Set(['stone', 'stones', 'gem', 'gems', 'gemstone', 'gemstones', 'a', 'an', 'the', 'and', 'for', 'from', 'in', 'of', 'with', 'natural'])

const UNTREATED = ['unheated', 'no heat', 'non heated', 'not heated', 'untreated', 'no treatment', 'not treated', 'nonheated']
const HEATED = ['heated', 'heat treated', 'heat']

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9.]+/g, ' ')
    .trim()

const round2 = (n: number) => Math.round(n * 100) / 100

export function parseQuery(raw: string, vocab: Vocabulary): ParsedQuery {
  const out: ParsedQuery = { gem: [], color: [], shade: [], origin: [], treatment: [], untreated: false, ctMin: null, ctMax: null, rest: '', understood: [] }
  let text = ` ${raw.toLowerCase().replace(/[–—]/g, '-')} `

  // Carats first, while the hyphen and decimal point are still there: "3-5 ct", "3 to 5 carats", "2.5ct"
  const range = text.match(/(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\s*(?:ct|cts|carat|carats|crt)\b/)
  const single = range ? null : text.match(/(\d+(?:\.\d+)?)\s*(?:ct|cts|carat|carats|crt)\b/)
  if (range) {
    const [a, b] = [Number(range[1]), Number(range[2])].sort((x, y) => x - y)
    out.ctMin = a
    out.ctMax = b
    out.understood.push({ kind: 'carats', label: `${a}–${b} ct` })
    text = text.replace(range[0], ' ')
  } else if (single) {
    // "3 ct" means about 3 carats: within 10% either way
    const n = Number(single[1])
    out.ctMin = round2(n * 0.9)
    out.ctMax = round2(n * 1.1)
    out.understood.push({ kind: 'carats', label: `about ${n} ct` })
    text = text.replace(single[0], ' ')
  }

  let words = normalize(text).split(' ').filter(Boolean)

  // Phrases from the vocabulary; on the same words, a gem beats a place, a place a color family, a family a shade
  type Hit = { kind: Understood['kind']; slug?: string; label: string }
  const index = new Map<string, Hit>()
  const add = (phrase: string, hit: Hit) => {
    const key = normalize(phrase)
    if (key && !index.has(key)) index.set(key, hit)
  }
  for (const p of UNTREATED) add(p, { kind: 'untreated', label: 'Untreated' })
  for (const t of vocab.gems) for (const n of t.names) add(n, { kind: 'gem', slug: t.slug, label: t.label })
  for (const t of vocab.origins) for (const n of t.names) add(n, { kind: 'origin', slug: t.slug, label: t.label })
  for (const t of vocab.colors) for (const n of t.names) add(n, { kind: 'color', slug: t.slug, label: t.label })
  for (const t of vocab.shades) for (const n of t.names) add(n, { kind: 'shade', slug: t.slug, label: t.label })
  const heated = vocab.treatments.find((t) => t.names.some((n) => normalize(n) === 'heated'))
  if (heated) for (const p of HEATED) add(p, { kind: 'treatment', slug: heated.slug, label: heated.label })
  for (const t of vocab.treatments) for (const n of t.names) if (normalize(n) !== 'none') add(n, { kind: 'treatment', slug: t.slug, label: t.label })

  const rest: string[] = []
  const seen = new Set<string>()
  for (let i = 0; i < words.length; ) {
    let matched = 0
    for (let len = Math.min(4, words.length - i); len >= 1; len--) {
      const hit = index.get(words.slice(i, i + len).join(' '))
      if (!hit) continue
      matched = len
      const key = `${hit.kind}:${hit.slug ?? ''}`
      if (!seen.has(key)) {
        seen.add(key)
        if (hit.kind === 'untreated') out.untreated = true
        else if (hit.slug) out[hit.kind as 'gem' | 'color' | 'shade' | 'origin' | 'treatment'].push(hit.slug)
        out.understood.push({ kind: hit.kind, label: hit.label, slug: hit.slug })
      }
      break
    }
    if (matched) i += matched
    else {
      if (!FILLER.has(words[i])) rest.push(words[i])
      i++
    }
  }
  words = rest
  // Nothing understood: search exactly what was typed (stock numbers such as BAL-AQ-00024)
  out.rest = out.understood.length ? words.join(' ') : raw.trim()
  // "Untreated" and "heated" together cancel out: keep neither
  if (out.untreated && out.treatment.length) {
    out.untreated = false
    out.treatment = []
    out.understood = out.understood.filter((u) => u.kind !== 'untreated' && u.kind !== 'treatment')
  }
  return out
}

/** Names a vocabulary term can be found by: "Blue-green (teal)" → blue-green, blue green, teal. */
export function namesOf(label: string, extra: (string | null | undefined)[] = []): string[] {
  const parts = label
    .split(/[/()]|,/)
    .map((p) => p.trim())
    .filter(Boolean)
  return [...new Set([label, ...parts, ...extra.filter((x): x is string => Boolean(x && x.trim()))])]
}
