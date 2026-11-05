// Builds the color system from src/seed/colors-data.json (scripts/build-colors-seed.mjs) and
// moves existing stones from the old single color field to the new family. Safe to run again:
// a family or shade the Owner has edited keeps its swatch and description; a stone that already
// has a family is left alone. Stops with an error if any stone ends up without a family.
// Run: npm run seed:colors   (npm run seed:colors:production for the live database)
import config from '@payload-config'
import { getPayload } from 'payload'

import { canonicalFamilySlug } from '@/domain/colors'

import data from './colors-data.json'

type SeedFamily = { name: string; slug: string; hex: string; hex2: string | null; spectrum: boolean; order: number }
type SeedShade = {
  name: string
  slug: string
  family: string
  hex: string
  hex2: string | null
  synonyms: string[]
  description: string | null
  gems: string[]
  labOnly: boolean
  labDefinition: string | null
  sources: string[]
  order: number
}
type GemColors = Record<string, { families: string[] }>

const payload = await getPayload({ config })
const context = { disableRevalidate: true }
const list = { limit: 5000, pagination: false, depth: 0, overrideAccess: true } as const
const allGems = async () => (await payload.find({ collection: 'gem-types', ...list })).docs

// ── Families ───────────────────────────────────────────────────────
const familyIds = new Map((await payload.find({ collection: 'color-families', ...list })).docs.map((f) => [f.slug as string, f.id]))
let created = 0
for (const f of data.families as SeedFamily[]) {
  if (familyIds.has(f.slug)) continue
  const doc = await payload.create({ collection: 'color-families', data: f as never, overrideAccess: true, context })
  familyIds.set(f.slug, doc.id)
  created++
}
console.log(`Color families: ${created} created, ${familyIds.size} in all`)

// ── Shades ─────────────────────────────────────────────────────────
const gemDocs = await allGems()
const gemIds = new Map(gemDocs.map((g) => [g.slug as string, g.id]))
const shadeDocs = new Map((await payload.find({ collection: 'color-shades', ...list })).docs.map((s) => [s.slug as string, s]))
created = 0
for (const s of data.shades as SeedShade[]) {
  const family = familyIds.get(s.family)
  if (!family) throw new Error(`Shade ${s.slug}: no family ${s.family}`)
  if (shadeDocs.has(s.slug)) continue
  await payload.create({
    collection: 'color-shades',
    data: { ...s, family, gems: s.gems.map((g) => gemIds.get(g)).filter(Boolean) } as never,
    overrideAccess: true,
    context,
  })
  created++
}
console.log(`Color shades: ${created} created`)

// ── Colors each gem occurs in (only fills empty ones) ──────────────
let gemsSet = 0
for (const [slug, entry] of Object.entries(data.gemColors as GemColors)) {
  const gem = gemDocs.find((g) => g.slug === slug)
  if (!gem || gem.colors?.length) continue
  const colors = entry.families.map((f) => familyIds.get(f)).filter((v): v is number => Boolean(v))
  if (!colors.length) continue
  await payload.update({ collection: 'gem-types', id: gem.id, data: { colors }, overrideAccess: true, context })
  gemsSet++
}
console.log(`Gems given a color range: ${gemsSet}`)

// ── Stones: old single color → family ──────────────────────────────
const gemsNow = await allGems()
const byId = new Map(gemsNow.map((g) => [g.id, g]))
const parentOf = (g: (typeof gemsNow)[number]) => (typeof g.parent === 'object' ? g.parent?.id : g.parent)
/** The gem's first color, or the nearest parent's when it has none of its own */
const usualFamily = (gemId: number): number | null => {
  let g = byId.get(gemId)
  for (let i = 0; g && i < 8; i++) {
    const first = g.colors?.[0]
    if (first) return typeof first === 'object' ? first.id : first
    const up = parentOf(g)
    g = up ? byId.get(up) : undefined
  }
  return null
}

const stones = await payload.find({
  collection: 'stones',
  limit: 20000,
  pagination: false,
  depth: 0,
  overrideAccess: true,
  select: { colorFamily: true, family: true, gemType: true, secondaryHue: true, slug: true },
})
const moved: Record<string, number> = {}
for (const s of stones.docs) {
  if (s.family) continue
  const legacy = s.colorFamily ?? null
  const family = legacy ? familyIds.get(canonicalFamilySlug(legacy)) : usualFamily(s.gemType as number)
  if (!family) continue
  await payload.update({
    collection: 'stones',
    id: s.id,
    // Yellow-green was a family of its own; now it is green with a yellowish secondary hue
    data: { family, ...(legacy === 'yellow-green' && !s.secondaryHue ? { secondaryHue: 'yellowish' as const } : {}) },
    overrideAccess: true,
    context,
  })
  const key = legacy ?? '(none: from the gem)'
  moved[key] = (moved[key] ?? 0) + 1
}
console.log('Stones given a family, by old color:', JSON.stringify(moved))

const missing = await payload.count({ collection: 'stones', where: { family: { exists: false } }, overrideAccess: true })
const total = await payload.count({ collection: 'stones', overrideAccess: true })
console.log(`Stones: ${total.totalDocs}, without a color family: ${missing.totalDocs}`)
if (missing.totalDocs) {
  const list = await payload.find({ collection: 'stones', where: { family: { exists: false } }, limit: 50, depth: 0, overrideAccess: true, select: { slug: true } })
  console.log('  No family for:', list.docs.map((s) => s.slug).join(', '))
}
process.exit(missing.totalDocs ? 1 : 0)
