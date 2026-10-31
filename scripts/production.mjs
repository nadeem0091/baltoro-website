// Runs a Payload command against the LIVE database (the one in vercel-production.env),
// instead of the development database in .env.
// Usage (through npm, see package.json):
//   npm run create-owner:production     asks for email, name and password; nothing is printed
//   npm run db:check:production         read-only: does the live database match the code?
//   npm run db:baseline:production      one time: mark the live database as having the baseline
//   npm run migrate:status:production   which migration files have run on the live database
//   npm run migrate:production          run new migration files (make a Neon backup branch first!)
import { spawn } from 'node:child_process'
import fs from 'node:fs'

const file = 'vercel-production.env'
if (!fs.existsSync(file)) {
  console.log(`${file} not found in this folder. Nothing was changed.`)
  process.exit(1)
}
const env = Object.fromEntries(
  fs
    .readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]),
)
if (!env.DATABASE_URL || env.DATABASE_URL.startsWith('PASTE_')) {
  console.log('The live DATABASE_URL is missing in vercel-production.env. Nothing was changed.')
  process.exit(1)
}
const args = process.argv.slice(2)
if (args.length === 0) {
  console.log('Say which command to run, e.g. node scripts/production.mjs migrate:status')
  process.exit(1)
}
console.log(`Running "payload ${args.join(' ')}" on the LIVE database.\n`)
const child = spawn('npx', ['payload', ...args], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, DATABASE_URL: env.DATABASE_URL, PAYLOAD_SECRET: env.PAYLOAD_SECRET, NODE_OPTIONS: '--no-deprecation' },
})
child.on('exit', (code) => process.exit(code ?? 0))
