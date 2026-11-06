// Moves the old Gem Guide drafts (the hidden "guide" group on each gem in the tree) into the
// Gem Guides collection, as Drafts (Update 02+03 F). Safe to run again: a gem that already has
// a guide is skipped. The old fields are not touched, so nothing is lost; they are removed in a
// later migration once the counts below are confirmed.
// Run: DRY_RUN=1 npm run guides:move     (prints the counts, saves nothing)
//      npm run guides:move               (development database)
//      npm run guides:move:production    (the live database, after migrate:production)
import config from '@payload-config'
import { getPayload } from 'payload'

import type { GemType } from '@/payload-types'

const payload = await getPayload({ config })
const dryRun = process.env.DRY_RUN === '1'
const context = { disableRevalidate: true }

const gems = (await payload.find({ collection: 'gem-types', depth: 0, limit: 5000, pagination: false, overrideAccess: true })).docs as GemType[]
const withGuide = gems.filter((g) => g.guide?.status && g.guide.status !== 'none')
const byStatus = withGuide.reduce<Record<string, number>>((acc, g) => ({ ...acc, [g.guide!.status!]: (acc[g.guide!.status!] ?? 0) + 1 }), {})
const guidesBefore = (await payload.count({ collection: 'gem-guides', overrideAccess: true })).totalDocs
const existing = new Set(
  (await payload.find({ collection: 'gem-guides', depth: 0, limit: 5000, pagination: false, overrideAccess: true, select: { gem: true } })).docs.map((d) =>
    typeof d.gem === 'object' ? d.gem?.id : d.gem,
  ),
)

const created: string[] = []
const skipped: string[] = []
for (const g of withGuide) {
  if (existing.has(g.id)) {
    skipped.push(`${g.name} (has a guide already)`)
    continue
  }
  const old = g.guide!
  const data = {
    title: g.name,
    gem: g.id,
    slug: g.slug ?? undefined,
    // Moved as a Draft whatever it was before: the Owner publishes from the new collection
    status: 'draft' as const,
    summary: g.summary ?? undefined,
    glance: {
      family: old.species ?? g.species ?? undefined,
      hardness: g.mohs ?? undefined,
      birthstone: g.birthstone ?? undefined,
      pakistan: g.foundInPakistan ? ('yes' as const) : ('unconfirmed' as const),
    },
    about: old.overview ?? undefined,
    colorNotes: old.colors ?? undefined,
    localitiesIntro: old.origins ?? undefined,
    treatmentsIntro: old.treatments ?? undefined,
    care: old.care ?? undefined,
    quality: old.buying ?? undefined,
    researchNotes: old.sources ? `Moved from the old guide fields. Old note: ${old.sources}` : 'Moved from the old guide fields.',
  }
  if (!dryRun) await payload.create({ collection: 'gem-guides', data, overrideAccess: true, context })
  created.push(`${g.name} (${old.status})`)
}

const guidesAfter = (await payload.count({ collection: 'gem-guides', overrideAccess: true })).totalDocs
const draftsAfter = (await payload.count({ collection: 'gem-guides', where: { status: { equals: 'draft' } }, overrideAccess: true })).totalDocs
const oldAfter = gems.filter((g) => g.guide?.overview).length

console.log(dryRun ? 'DRY RUN: nothing was saved.' : 'Saved.')
console.log(`Gems with an old guide: ${withGuide.length} (${Object.entries(byStatus).map(([k, v]) => `${k}: ${v}`).join(', ') || 'none'})`)
console.log(`Gem Guides before: ${guidesBefore}, after: ${dryRun ? `${guidesBefore} (would be ${guidesBefore + created.length})` : guidesAfter}, drafts after: ${draftsAfter}`)
console.log(`${dryRun ? 'Would create' : 'Created'} (${created.length}):`, created.join(', ') || 'none')
console.log(`Skipped (${skipped.length}):`, skipped.join(', ') || 'none')
console.log(`Old guide text kept on ${oldAfter} gems (hidden in the admin until removed by a later migration).`)
const ok = dryRun || guidesAfter === guidesBefore + created.length
process.exit(ok ? 0 : 1)
