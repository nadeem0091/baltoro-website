// Turns the origins list into the tree Country → Region → Locality (Update 02+03 D) and gives
// each place approximate, area-level coordinates for the maps. Safe to run again: existing
// places keep their slugs (so /origin/… addresses stay) and anything the Owner set is kept.
// Run: npm run seed:origins              (DRY_RUN=1 to only print what would change)
//      npm run seed:origins:production   (the live database)
import config from '@payload-config'
import { getPayload } from 'payload'

import { ensureOriginTree } from './origins-data'

const payload = await getPayload({ config })
const dryRun = process.env.DRY_RUN === '1'
const stonesWithOrigin = async () => (await payload.count({ collection: 'stones', where: { origin: { exists: true } }, overrideAccess: true })).totalDocs

const stonesBefore = await stonesWithOrigin()
const { before, report } = await ensureOriginTree(payload, { dryRun })
const after = await payload.count({ collection: 'origins', overrideAccess: true })
const mapped = await payload.count({ collection: 'origins', where: { and: [{ lat: { exists: true } }, { lng: { exists: true } }] }, overrideAccess: true })
const stonesAfter = await stonesWithOrigin()

console.log(dryRun ? 'DRY RUN: nothing was saved.' : 'Saved.')
console.log(`Origins before: ${before}, after: ${after.totalDocs}, with map coordinates: ${mapped.totalDocs}`)
console.log('Created:', report.created.join(', ') || 'none')
console.log('Updated:', report.updated.join('; ') || 'none')
console.log('Unchanged:', report.unchanged.join(', ') || 'none')
console.log(`Stones with an origin before: ${stonesBefore}, after: ${stonesAfter}`)
process.exit(stonesBefore === stonesAfter ? 0 : 1)
