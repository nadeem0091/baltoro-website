// Re-saves every stone so calculated fields (USD total, ranking, color family) are fresh.
// Run with: npm run reindex   (also fills gem-type color families on older databases)
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedCatalog } from './catalog'

const payload = await getPayload({ config })
await seedCatalog(payload)
const { docs } = await payload.find({ collection: 'stones', limit: 1000, depth: 0, overrideAccess: true })
for (const doc of docs) {
  await payload.update({
    collection: 'stones',
    id: doc.id,
    data: {},
    overrideAccess: true,
    context: { disableRevalidate: true },
  })
}
payload.logger.info(`Re-indexed ${docs.length} stones`)
process.exit(0)
