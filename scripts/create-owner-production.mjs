// Creates the Owner account on the LIVE database (the one in vercel-production.env),
// instead of the development database in .env.
// Usage: npm run create-owner:production   (asks for email, name and password; nothing is printed)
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
console.log('Creating the Owner account on the LIVE database.\n')
const child = spawn('npx', ['payload', 'run', 'src/seed/create-owner.ts'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, DATABASE_URL: env.DATABASE_URL, PAYLOAD_SECRET: env.PAYLOAD_SECRET, NODE_OPTIONS: '--no-deprecation' },
})
child.on('exit', (code) => process.exit(code ?? 0))
