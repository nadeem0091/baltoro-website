// Read-only: stone and gem-type counts in plain SQL, so it works before and after a migration.
// Run: npx payload run src/db/counts.ts   (prints one line of JSON)
import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'

type Db = { drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> } }

const payload = await getPayload({ config })
const db = (payload.db as unknown as Db).drizzle
const one = async (q: unknown) => Number((await db.execute(q)).rows[0]?.n ?? 0)

const perGem = (
  await db.execute(sql`SELECT g.slug, COUNT(s.id)::int AS n FROM gem_types g LEFT JOIN stones s ON s.gem_type_id = g.id GROUP BY g.slug ORDER BY g.slug`)
).rows
console.log(
  JSON.stringify({
    stones: await one(sql`SELECT COUNT(*)::int AS n FROM stones`),
    liveStones: await one(sql`SELECT COUNT(*)::int AS n FROM stones WHERE status IN ('live', 'reserved')`),
    gemTypes: await one(sql`SELECT COUNT(*)::int AS n FROM gem_types`),
    stonesWithoutGem: await one(sql`SELECT COUNT(*)::int AS n FROM stones WHERE gem_type_id IS NULL`),
    stonesPerGem: Object.fromEntries(perGem.map((r) => [r.slug, r.n])),
  }),
)
process.exit(0)
