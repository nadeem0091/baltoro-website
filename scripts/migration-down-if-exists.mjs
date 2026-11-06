// Makes a generated migration's down() safe to run twice (IF EXISTS everywhere). Usage: node scripts/migration-down-if-exists.mjs src/migrations/<file>.ts
import fs from 'node:fs'
const f = process.argv[2]
let s = fs.readFileSync(f, 'utf8')
const i = s.indexOf('export async function down')
let down = s.slice(i)
down = down
  .replace(/^\s*ALTER TABLE "[^"]+" DISABLE ROW LEVEL SECURITY;\n/gm, '')
  .replace(/DROP TABLE "/g, 'DROP TABLE IF EXISTS "')
  .replace(/DROP CONSTRAINT "/g, 'DROP CONSTRAINT IF EXISTS "')
  .replace(/DROP INDEX "/g, 'DROP INDEX IF EXISTS "')
  .replace(/DROP COLUMN "/g, 'DROP COLUMN IF EXISTS "')
  .replace(/DROP TYPE "/g, 'DROP TYPE IF EXISTS "')
  .replace(/^\s*\n/gm, '')
// Constraint and column on the shared table first, then the guide tables
const lines = down.split('\n')
const shared = lines.filter((l) => l.includes('payload_locked_documents_rels'))
const rest = lines.filter((l) => !l.includes('payload_locked_documents_rels'))
const at = rest.findIndex((l) => l.includes('DROP TABLE'))
rest.splice(at, 0, ...shared.map((l) => '  ' + l.trim()))
down = rest.join('\n').replace('await db.execute(sql`\n  ', 'await db.execute(sql`\n  ')
fs.writeFileSync(f, s.slice(0, i) + down)
