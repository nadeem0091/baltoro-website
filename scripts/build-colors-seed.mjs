// Turns the research (docs/research/colors.json) into what the site seeds from (src/seed/colors-data.json).
// Usage: node scripts/build-colors-seed.mjs   (re-run after the research changes)
import fs from 'node:fs'

const research = JSON.parse(fs.readFileSync('docs/research/colors.json', 'utf8'))
const gems = new Set(JSON.parse(fs.readFileSync('src/seed/taxonomy-data.json', 'utf8')).nodes.map((n) => n.slug))

// The fourteen families, in spectrum order. Swatches are display choices, not claims.
const families = [
  { name: 'Red', slug: 'red', hex: '#9B1B30', hex2: null, spectrum: true },
  { name: 'Pink', slug: 'pink', hex: '#D9548A', hex2: null, spectrum: true },
  { name: 'Orange', slug: 'orange', hex: '#D98A3D', hex2: null, spectrum: true },
  { name: 'Yellow', slug: 'yellow', hex: '#E3A428', hex2: null, spectrum: true },
  { name: 'Green', slug: 'green', hex: '#0F7A4F', hex2: null, spectrum: true },
  { name: 'Blue-green (teal)', slug: 'blue-green', hex: '#3FB2B0', hex2: null, spectrum: true },
  { name: 'Blue', slug: 'blue', hex: '#1F4FA3', hex2: null, spectrum: true },
  { name: 'Violet / purple', slug: 'purple', hex: '#6E3FA3', hex2: null, spectrum: true },
  { name: 'Brown', slug: 'brown', hex: '#8A5A3B', hex2: null, spectrum: false },
  { name: 'Black', slug: 'black', hex: '#2A2A30', hex2: null, spectrum: false },
  { name: 'White / colorless', slug: 'colorless', hex: '#E9E6E0', hex2: null, spectrum: false },
  { name: 'Grey', slug: 'grey', hex: '#8E8E96', hex2: null, spectrum: false },
  { name: 'Multicolor', slug: 'multicolor', hex: '#D9548A', hex2: '#0F7A4F', spectrum: false },
  { name: 'Color-change', slug: 'color-change', hex: '#0F7A4F', hex2: '#9B1B30', spectrum: false },
].map((f, i) => ({ ...f, order: (i + 1) * 10 }))
const familySlugs = new Set(families.map((f) => f.slug))

// Held back until the Owner decides: sources flag these names as possible trademarks
// (docs/research/colors.json, open question 13). Seafoam stays: the Owner's own brief names it.
const HELD_BACK = new Set(['Fanta', 'Chocolate', 'Grape'])

const labText = (d) => (d ? `${d.lab}: ${d.text}` : null)
const shades = research.shades
  .filter((s) => !HELD_BACK.has(s.name))
  .map((s, i) => {
    if (!familySlugs.has(s.family)) throw new Error(`${s.slug}: unknown family ${s.family}`)
    return {
      name: s.name,
      slug: s.slug,
      family: s.family,
      hex: s.hex,
      hex2: s.hex2 ?? null,
      synonyms: s.synonyms ?? [],
      description: s.description ?? null,
      gems: (s.gems ?? []).filter((g) => gems.has(g)),
      labOnly: Boolean(s.labOnly),
      labDefinition: labText(s.labDefinition),
      sources: s.sources ?? [],
      order: (i + 1) * 10,
    }
  })
if (new Set(shades.map((s) => s.slug)).size !== shades.length) throw new Error('duplicate shade slugs')

const gemColors = Object.fromEntries(
  Object.entries(research.gemColors)
    .filter(([slug, v]) => gems.has(slug) && v.families?.length)
    .map(([slug, v]) => [slug, { families: v.families.filter((f) => familySlugs.has(f)) }]),
)

fs.writeFileSync('src/seed/colors-data.json', JSON.stringify({ researched: research.researched, families, shades, gemColors }, null, 1) + '\n')
console.log(`${families.length} families, ${shades.length} shades (${shades.filter((s) => s.labOnly).length} lab-only), ${Object.keys(gemColors).length} gems with a color range`)
console.log(`Held back: ${[...HELD_BACK].join(', ')}`)
