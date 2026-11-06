// Loads a researched Gem Guide into the admin as a Draft (Update 02+03 F, plan section 8).
// Reads docs/research/gems/<slug>.json (written from the notes file next to it).
// - The guide is created or refreshed for its gem. A guide that is Published is never overwritten.
// - Places the research names that are not in Origins yet are added at area level, hidden
//   ("waiting"), and approved automatically when the guide is published.
// - Prices in the file are whole US dollars; they are stored in cents.
// Run: GUIDE=aquamarine DRY_RUN=1 npm run guides:import    (prints the counts, saves nothing)
//      GUIDE=aquamarine npm run guides:import
//      GUIDE=aquamarine npm run guides:import:production   (live, after the Owner's backup)
import config from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import { RESEARCH_NOTE } from '@/collections/GemGuides'
import { collectCites, priceRowProblems, unknownCites } from '@/domain/guide'
import type { GemGuide } from '@/payload-types'

type FileOrigin = { slug: string; name: string; kind: 'country' | 'region' | 'locality'; parent?: string; lat: number; lng: number; aliases?: string[]; sources: string[] }
type FileGuide = Omit<GemGuide, 'id' | 'gem' | 'createdAt' | 'updatedAt' | 'localities' | 'prices' | 'types' | 'status'> & {
  gem: string
  origins?: FileOrigin[]
  types?: (Omit<NonNullable<GemGuide['types']>[number], 'gemType'> & { gemType?: string })[]
  localities?: (Omit<NonNullable<GemGuide['localities']>[number], 'origin'> & { origin?: string })[]
  prices?: (Omit<NonNullable<GemGuide['prices']>[number], 'low' | 'high'> & { low: number; high: number })[]
}

const payload = await getPayload({ config })
const dryRun = process.env.DRY_RUN === '1'
const slug = (process.env.GUIDE ?? '').trim()
if (!/^[a-z0-9-]+$/.test(slug)) {
  console.log('Say which guide, e.g. GUIDE=aquamarine npm run guides:import')
  process.exit(1)
}
const file = path.resolve(process.cwd(), 'docs/research/gems', `${slug}.json`)
const data = JSON.parse(fs.readFileSync(file, 'utf8')) as FileGuide
const context = { disableRevalidate: true }

const findOne = async (collection: 'gem-types' | 'origins', s: string) =>
  (await payload.find({ collection, where: { slug: { equals: s } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] ?? null

// ── Check the file before anything is saved ──
const problems: string[] = []
const keys = (data.sources ?? []).map((s) => s.key.trim().toLowerCase())
const missing = unknownCites(collectCites(data as unknown as Record<string, unknown>), keys)
if (missing.length) problems.push(`Cited but not in sources: ${missing.join(', ')}`)
for (const [i, p] of (data.prices ?? []).entries()) {
  const pr = priceRowProblems({ low: Math.round(p.low * 100), high: Math.round(p.high * 100), currency: p.currency })
  if (pr.length) problems.push(`Price row ${i + 1}: ${pr.join(' ')}`)
  if (!p.cite || p.cite.split(',').filter((k) => k.trim()).length < 2) problems.push(`Price row ${i + 1} needs at least 2 sources`)
}
const gem = await findOne('gem-types', data.gem)
if (!gem) problems.push(`Gem "${data.gem}" is not in the gem tree`)
if (problems.length) {
  console.log('Nothing was saved. Fix these in the file first:\n- ' + problems.join('\n- '))
  process.exit(1)
}

// ── Places ──
const originsBefore = (await payload.count({ collection: 'origins', overrideAccess: true })).totalDocs
const createdPlaces: string[] = []
const originIds = new Map<string, number>()
for (const o of data.origins ?? []) {
  const found = await findOne('origins', o.slug)
  if (found) {
    originIds.set(o.slug, found.id)
    continue
  }
  const parent = o.parent ? (originIds.get(o.parent) ?? (await findOne('origins', o.parent))?.id) : undefined
  if (o.parent && !parent && !dryRun) throw new Error(`Parent place "${o.parent}" of ${o.name} not found`)
  createdPlaces.push(`${o.name} (${o.kind})`)
  if (dryRun) {
    originIds.set(o.slug, -1)
    continue
  }
  const doc = await payload.create({
    collection: 'origins',
    overrideAccess: true,
    context,
    data: {
      name: o.name,
      slug: o.slug,
      kind: o.kind,
      parent: parent ?? undefined,
      lat: o.lat,
      lng: o.lng,
      country: o.kind === 'country' ? o.name : 'Pakistan',
      aliases: o.aliases,
      sources: o.sources,
      status: 'pending',
      suggestionNote: `${RESEARCH_NOTE} ${data.title}`,
    },
  })
  originIds.set(o.slug, doc.id)
}
const placeId = async (s: string | undefined) => {
  if (!s) return undefined
  const id = originIds.get(s) ?? (await findOne('origins', s))?.id
  if (!id && !dryRun) throw new Error(`Place "${s}" not found: add it under "origins" in the file`)
  return id && id > 0 ? id : undefined
}
const gemId = async (s: string | undefined) => (s ? ((await findOne('gem-types', s))?.id ?? undefined) : undefined)

// ── The guide ──
const existing = (await payload.find({ collection: 'gem-guides', where: { gem: { equals: gem!.id } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] ?? null
if (existing?.status === 'published') {
  console.log(`${data.title} is Published, so it was not overwritten. Set it back to Draft first if it should be replaced.`)
  process.exit(1)
}
const { origins: _o, gem: _g, ...rest } = data
const doc = {
  ...rest,
  gem: gem!.id,
  slug: data.slug ?? gem!.slug ?? slug,
  status: existing?.status === 'review' ? ('review' as const) : ('draft' as const),
  types: await Promise.all((data.types ?? []).map(async (t) => ({ ...t, gemType: await gemId(t.gemType) }))),
  localities: await Promise.all((data.localities ?? []).map(async (l) => ({ ...l, origin: await placeId(l.origin) }))),
  prices: (data.prices ?? []).map((p) => ({ ...p, low: Math.round(p.low * 100), high: Math.round(p.high * 100) })),
  researchNotes: `docs/research/gems/${slug}.md`,
}
if (!dryRun) {
  if (existing) await payload.update({ collection: 'gem-guides', id: existing.id, data: doc as never, overrideAccess: true, context })
  else await payload.create({ collection: 'gem-guides', data: doc as never, overrideAccess: true, context })
}
const originsAfter = (await payload.count({ collection: 'origins', overrideAccess: true })).totalDocs

console.log(dryRun ? 'DRY RUN: nothing was saved.' : 'Saved as a Draft.')
console.log(`Guide: ${data.title} (${existing ? 'refreshed' : 'created'})`)
console.log(
  `Rows: ${doc.types.length} types, ${doc.localities.length} localities (${doc.localities.filter((l) => l.origin).length} on the map), ${doc.prices.length} price rows, ${(data.treatments ?? []).length} treatments, ${(data.imitations ?? []).length} look-alikes, ${(data.faq ?? []).length} questions, ${(data.sources ?? []).length} sources`,
)
console.log(`Origins before: ${originsBefore}, after: ${dryRun ? `${originsBefore} (would be ${originsBefore + createdPlaces.length})` : originsAfter}`)
console.log(`Places ${dryRun ? 'to add' : 'added'} (hidden until the guide is published):`, createdPlaces.join(', ') || 'none')
process.exit(0)
