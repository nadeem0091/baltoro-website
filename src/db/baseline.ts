// Marks an EXISTING database as already having the baseline migration, so that from now
// on only new migration files run on it. Safe to run twice.
// Run: npm run db:baseline   (npm run db:baseline:production for the live database)
// It refuses if the database's tables differ from the code.
import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'

import { migrations } from '../migrations'
import { schemaDifferences } from './schema-diff'

const BASELINE = migrations[0].name

type Db = { drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> } }

const payload = await getPayload({ config })
const db = (payload.db as unknown as Db).drizzle

const statements = await schemaDifferences(payload)
if (statements.length > 0) {
  console.log(`Stopped: the database differs from the code in ${statements.length} place(s). Nothing was changed.`)
  for (const s of statements) console.log(`  ${s.split('\n')[0]}`)
  process.exit(1)
}

const done = await db.execute(sql`SELECT id FROM payload_migrations WHERE name = ${BASELINE}`)
if (done.rows.length === 0) {
  await db.execute(sql`INSERT INTO payload_migrations (name, batch, updated_at, created_at) VALUES (${BASELINE}, 1, now(), now())`)
}
// The "dev" row was written by the old automatic schema push, which is now switched off
const dev = await db.execute(sql`DELETE FROM payload_migrations WHERE batch = -1 RETURNING id`)

console.log(
  done.rows.length === 0
    ? `Done: the database is marked as having "${BASELINE}".`
    : `Already done: the database already has "${BASELINE}".`,
)
if (dev.rows.length > 0) console.log('Removed the old automatic-push marker.')
process.exit(0)
