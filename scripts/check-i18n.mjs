// Checks that every static t('key') used with a next-intl namespace exists in en.json.
// Usage: node scripts/check-i18n.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const messages = JSON.parse(readFileSync('src/i18n/messages/en.json', 'utf8'))
const get = (path) => path.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), messages)

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) yield* files(p)
    else if (/\.tsx?$/.test(name)) yield p
  }
}

let missing = 0
for (const file of files('src')) {
  const src = readFileSync(file, 'utf8')
  const ns = [...src.matchAll(/(?:useTranslations|getTranslations)\(\s*'([\w.]+)'\s*\)/g)].map((m) => m[1])
  if (!ns.length) continue
  for (const m of src.matchAll(/\bt\(\s*'([\w.]+)'/g)) {
    if (!ns.some((n) => get(`${n}.${m[1]}`) !== undefined)) {
      console.log(`${file}: missing ${ns.join('|')}.${m[1]}`)
      missing++
    }
  }
}
console.log(missing ? `${missing} missing` : 'All keys found')
process.exit(missing ? 1 : 0)
