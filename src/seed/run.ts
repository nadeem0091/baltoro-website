// Run with: npm run seed            (catalog setup + sample data)
//           npm run samples:delete  (removes every sample document)
//           npm run seed:content    (adds missing Gem Guide and policy drafts only)
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedContent } from './content'
import { deleteSamples, seedSamples } from './samples'

const payload = await getPayload({ config })

if (process.env.SEED_MODE === 'delete') {
  const counts = await deleteSamples(payload)
  payload.logger.info(`Deleted samples: ${JSON.stringify(counts)}`)
} else if (process.env.SEED_MODE === 'content') {
  const counts = await seedContent(payload)
  payload.logger.info(`Added drafts: ${counts.guides} gem guides, ${counts.policies} policies`)
} else {
  const result = await seedSamples(payload)
  payload.logger.info(`Seeded ${result.stones} sample stones from ${result.sellers} sample sellers + BALTORO`)
  // After the catalog exists (gem types are created by the sample seed)
  const content = await seedContent(payload)
  payload.logger.info(`Added drafts: ${content.guides} gem guides, ${content.policies} policies`)
}
process.exit(0)
