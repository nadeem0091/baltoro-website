// Re-saves every stone so its calculated fields (USD total, ranking) follow the current rules,
// e.g. after Update 02+03 E9 started ranking real photos above drawn placeholders.
// Changes no stone's content and no reference data. Safe to run again.
// Run: npm run rerank   (npm run rerank:production for the live database)
import config from '@payload-config'
import { getPayload } from 'payload'

const payload = await getPayload({ config })
const { docs } = await payload.find({ collection: 'stones', limit: 20000, pagination: false, depth: 0, overrideAccess: true, select: { rankScore: true } })
let changed = 0
for (const doc of docs) {
  const after = await payload.update({ collection: 'stones', id: doc.id, data: {}, overrideAccess: true, context: { disableRevalidate: true } })
  if (after.rankScore !== doc.rankScore) changed++
}
console.log(`Stones re-saved: ${docs.length}, ranking changed: ${changed}`)
process.exit(0)
