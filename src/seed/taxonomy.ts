// Builds the gem tree from src/seed/taxonomy-data.json (scripts/build-taxonomy-seed.mjs).
// Safe to run again: existing gems keep their color, order and guide; only their place in the
// tree and research fields are set. Stones whose "variety" names a type move to that type,
// and the script stops with an error if any stone's address would change.
// Run: npm run seed:taxonomy   (npm run seed:taxonomy:production for the live database)
import config from '@payload-config'
import { getPayload } from 'payload'

import { buildTree, descendantsOf, findGemByName, type GemLevel, type GemNode } from '@/domain/gem-tree'

import data from './taxonomy-data.json'

type SeedNode = {
  name: string
  slug: string
  level: GemLevel
  parent: string | null
  menuGem: boolean
  aliases: string[]
  species: string | null
  foundInPakistan: boolean
  sources: string[]
  color: string | null
  colorFamily: string | null
  order: number
}

const payload = await getPayload({ config })
const context = { disableRevalidate: true }

const stoneAddresses = async () => {
  const res = await payload.find({
    collection: 'stones',
    depth: 1,
    limit: 20000,
    pagination: false,
    overrideAccess: true,
    select: { slug: true, gemType: true },
    populate: { 'gem-types': { slug: true, urlGem: true } },
  })
  return new Map(
    res.docs.map((s) => {
      const g = s.gemType as { slug?: string; urlGem?: string | null }
      return [s.id, `/gems/${g.urlGem || g.slug}/${s.slug}`]
    }),
  )
}

const before = await stoneAddresses()
console.log(`Stones before: ${before.size}`)

// ── The tree, parents first ─────────────────────────────────────────
const existing = await payload.find({ collection: 'gem-types', limit: 5000, pagination: false, depth: 0, overrideAccess: true })
const ids = new Map(existing.docs.map((d) => [d.slug as string, d.id]))
let created = 0
let updated = 0
for (const n of data.nodes as SeedNode[]) {
  const shared = {
    level: n.level,
    parent: n.parent ? ids.get(n.parent) : null,
    menuGem: n.menuGem,
    aliases: n.aliases,
    species: n.species,
    foundInPakistan: n.foundInPakistan,
    sources: n.sources,
  }
  const id = ids.get(n.slug)
  if (id) {
    await payload.update({ collection: 'gem-types', id, data: shared as never, overrideAccess: true, context })
    updated++
  } else {
    const doc = await payload.create({
      collection: 'gem-types',
      data: {
        ...shared,
        name: n.name,
        slug: n.slug,
        status: 'approved',
        order: n.order,
        color: n.color ?? '#A9A9B4',
        colorFamily: n.colorFamily,
      } as never,
      overrideAccess: true,
      context,
    })
    ids.set(n.slug, doc.id)
    created++
  }
}
console.log(`Gem tree: ${created} created, ${updated} updated`)

// ── Stones: move to the type their variety names, only within their own gem ──
const all = await payload.find({ collection: 'gem-types', limit: 5000, pagination: false, depth: 0, overrideAccess: true })
const tree = buildTree(
  all.docs.map(
    (d): GemNode => ({
      id: d.id,
      name: d.name,
      slug: d.slug as string,
      level: (d.level ?? 'gem') as GemLevel,
      parentId: typeof d.parent === 'object' ? (d.parent?.id ?? null) : (d.parent ?? null),
      menuGem: Boolean(d.menuGem),
      urlGem: d.urlGem || (d.slug as string),
      aliases: d.aliases ?? [],
      color: d.color,
      colorFamily: d.colorFamily ?? null,
      foundInPakistan: Boolean(d.foundInPakistan),
      order: d.order ?? 100,
      summary: d.summary ?? null,
    }),
  ),
)
const withVariety = await payload.find({
  collection: 'stones',
  where: { variety: { exists: true } },
  limit: 20000,
  pagination: false,
  depth: 0,
  overrideAccess: true,
  select: { variety: true, gemType: true, slug: true },
})
let moved = 0
for (const s of withVariety.docs) {
  const current = tree.byId.get(s.gemType as number)
  const target = s.variety ? findGemByName(tree, s.variety) : null
  if (!current || !target || target.id === current.id) continue
  if (!descendantsOf(tree, current).some((n) => n.id === target.id)) continue
  await payload.update({ collection: 'stones', id: s.id, data: { gemType: target.id }, overrideAccess: true, context })
  console.log(`  ${s.slug}: ${current.slug} → ${target.slug}`)
  moved++
}
console.log(`Stones moved to a more specific type: ${moved}`)

// ── Check: no stone may change address ──────────────────────────────
const after = await stoneAddresses()
const changed = [...before].filter(([id, url]) => after.get(id) !== url)
console.log(`Stones after: ${after.size}, addresses changed: ${changed.length}`)
for (const [id, url] of changed) console.log(`  ${url} → ${after.get(id)}`)
process.exit(changed.length || after.size !== before.size ? 1 : 0)
