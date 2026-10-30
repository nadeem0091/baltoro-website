// Run with: npm run seed            (catalog setup + sample data)
//           npm run samples:delete  (removes every sample document)
import config from '@payload-config'
import { getPayload } from 'payload'

import { deleteSamples, seedSamples } from './samples'

const payload = await getPayload({ config })

if (process.env.SEED_MODE === 'delete') {
  const counts = await deleteSamples(payload)
  payload.logger.info(`Deleted samples: ${JSON.stringify(counts)}`)
} else {
  const result = await seedSamples(payload)
  payload.logger.info(`Seeded ${result.stones} sample stones from ${result.sellers} sample sellers + BALTORO`)
}
process.exit(0)
