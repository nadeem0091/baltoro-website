// Read-only: compares the database's tables with what the code expects.
// Run: npm run db:check   (npm run db:check:production for the live database)
// Prints the SQL that would be needed to make them match. Changes nothing.
import config from '@payload-config'
import { getPayload } from 'payload'

import { schemaDifferences } from './schema-diff'

const payload = await getPayload({ config })
const statements = await schemaDifferences(payload)
if (statements.length === 0) {
  console.log('The database matches the code. Nothing is missing or extra.')
  process.exit(0)
}
console.log(`The database differs from the code in ${statements.length} place(s):\n`)
for (const s of statements) console.log(`  ${s.split('\n')[0]}`)
process.exit(1)
