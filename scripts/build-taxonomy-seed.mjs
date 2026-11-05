// Turns the research (docs/research/taxonomy.json) into the tree the site seeds from
// (src/seed/taxonomy-data.json) and the owner's review list (docs/research/pakistan-review.md).
// Usage: node scripts/build-taxonomy-seed.mjs   (re-run after the research changes)
import fs from 'node:fs'

const research = JSON.parse(fs.readFileSync('docs/research/taxonomy.json', 'utf8'))

// "Found in Pakistan" is a public claim: only from the owner's origin facts (BUILD_SPEC section 2)
// or from a source that was actually opened and read (taxonomy.md, "Opened and read").
// Mindat blocks automated reading, so claims resting on its search excerpts wait for the owner.
const OWNER_FACTS = new Set(['aquamarine', 'tourmaline', 'topaz', 'morganite', 'apatite', 'ruby', 'spinel'])
const OPENED = [
  'gia.edu/gems-gemology/fall-1982-gemstones-pakistan-gubelin',
  'gia.edu/gems-gemology/fall-1986-pink-topaz-gubelin',
  'pgjdc.org/gnjdata.php?cId=61',
  'gia.edu/peridot-description',
]
const confirmed = (n) =>
  OWNER_FACTS.has(n.slug) || (n.foundInPakistan && OPENED.some((u) => String(n.pakistanSource ?? '').includes(u)))

// Swatch color (design tokens where they exist) and usual color family. Display only, not a claim:
// Part C replaces the families with the researched color system.
const C = {
  ruby: '#9B1B30', sapphire: '#1F4FA3', emerald: '#0F7A4F', aqua: '#7FCFD6', pink: '#D9548A', peridot: '#9DBA3A',
  spinel: '#C2335A', orange: '#D98A3D', amethyst: '#6E3FA3', citrine: '#E3A428', garnet: '#7A1E2B', clear: '#CFC8BD',
  brown: '#8A5A3B', black: '#2A2A30', white: '#E9E6E0', teal: '#3FB2B0', mist: '#A9A9B4', peach: '#E2A49A', lapis: '#27408B',
}
const COLORS = {
  'beryl': [C.aqua, 'blue-green'], 'achroite': [C.white, 'colorless'], 'chromium-dravite': [C.emerald, 'green'], 'actinolite-quartz': [C.emerald, 'green'],
  'aqua-morganite': [C.peach, 'multicolor'], 'alkali-rich-beryl': [C.peach, 'pink'], 'bowtie-epidote': ['#5B6E2E', 'green'], 'heliodor': [C.citrine, 'yellow'], 'goshenite': [C.white, 'colorless'], 'red-beryl': [C.ruby, 'red'],
  'corundum': [C.sapphire, 'blue'], 'star-ruby': [C.ruby, 'red'], 'blue-sapphire': [C.sapphire, 'blue'], 'pink-sapphire': [C.pink, 'pink'],
  'yellow-sapphire': [C.citrine, 'yellow'], 'orange-sapphire': [C.orange, 'orange'], 'purple-sapphire': [C.amethyst, 'purple'],
  'green-sapphire': [C.emerald, 'green'], 'white-sapphire': [C.white, 'colorless'], 'padparadscha-sapphire': [C.peach, 'orange'],
  'star-sapphire': [C.sapphire, 'blue'], 'color-change-sapphire': [C.amethyst, 'multicolor'], 'parti-colored-sapphire': [C.teal, 'multicolor'],
  'black-sapphire': [C.black, 'black'], 'rock-crystal': [C.white, 'colorless'], 'smoky-quartz': [C.brown, 'brown'], 'rose-quartz': [C.pink, 'pink'],
  'ametrine': [C.amethyst, 'multicolor'], 'prasiolite': [C.peridot, 'green'], 'rutilated-quartz': [C.citrine, 'colorless'],
  'tourmalinated-quartz': [C.black, 'colorless'], 'phantom-quartz': [C.clear, 'colorless'], 'chlorite-quartz': [C.emerald, 'green'],
  'faden-quartz': [C.white, 'colorless'], 'gwindel-quartz': [C.brown, 'colorless'], 'scepter-quartz': [C.clear, 'colorless'],
  'chalcedony': [C.mist, 'blue'], 'agate': [C.brown, 'multicolor'], 'carnelian': [C.orange, 'orange'], 'onyx': [C.black, 'black'],
  'chrysoprase': [C.emerald, 'green'], 'bloodstone': [C.emerald, 'green'], 'rubellite': [C.spinel, 'red'], 'indicolite': [C.sapphire, 'blue'],
  'paraiba-tourmaline': [C.teal, 'blue-green'], 'verdelite': [C.emerald, 'green'], 'chrome-tourmaline': [C.emerald, 'green'],
  'watermelon-tourmaline': [C.pink, 'multicolor'], 'bi-color-tourmaline': [C.pink, 'multicolor'], 'cats-eye-tourmaline': [C.emerald, 'green'],
  'savannah-tourmaline': [C.orange, 'orange'], 'elbaite': [C.pink, 'pink'], 'liddicoatite': [C.pink, 'multicolor'], 'schorl': [C.black, 'black'],
  'dravite': [C.brown, 'brown'], 'almandine': [C.garnet, 'red'], 'pyrope': [C.garnet, 'red'], 'rhodolite': [C.spinel, 'red'],
  'spessartine': [C.orange, 'orange'], 'grossular': [C.peridot, 'green'], 'tsavorite': [C.emerald, 'green'], 'hessonite': [C.orange, 'orange'],
  'andradite': [C.peridot, 'green'], 'demantoid': [C.emerald, 'green'], 'uvarovite': [C.emerald, 'green'], 'color-change-garnet': [C.amethyst, 'multicolor'],
  'imperial-topaz': [C.orange, 'orange'], 'sherry-topaz': [C.citrine, 'yellow'], 'pink-topaz': [C.pink, 'pink'], 'blue-topaz': [C.aqua, 'blue'],
  'colorless-topaz': [C.white, 'colorless'], 'feldspar': [C.white, 'colorless'], 'moonstone': [C.white, 'colorless'], 'sunstone': [C.orange, 'orange'],
  'labradorite': [C.mist, 'multicolor'], 'rainbow-moonstone': [C.white, 'colorless'], 'amazonite': [C.teal, 'blue-green'], 'spodumene': [C.pink, 'pink'],
  'kunzite': [C.pink, 'pink'], 'hiddenite': [C.peridot, 'green'], 'triphane': [C.citrine, 'yellow'], 'chrysoberyl': [C.citrine, 'yellow'],
  'alexandrite': [C.teal, 'multicolor'], 'cats-eye-alexandrite': [C.teal, 'multicolor'], 'cats-eye-chrysoberyl': [C.citrine, 'yellow'], 'zoisite': [C.amethyst, 'purple'],
  'tanzanite': [C.amethyst, 'purple'], 'red-spinel': [C.ruby, 'red'], 'pink-spinel': [C.pink, 'pink'], 'orange-spinel': [C.orange, 'orange'],
  'cobalt-blue-spinel': [C.sapphire, 'blue'], 'blue-spinel': [C.sapphire, 'blue'], 'purple-spinel': [C.amethyst, 'purple'], 'black-spinel': [C.black, 'black'],
  'olivine': [C.peridot, 'yellow-green'], 'zircon': [C.aqua, 'blue'], 'fluorite': [C.amethyst, 'purple'], 'pink-fluorite': [C.pink, 'pink'],
  'titanite': [C.peridot, 'yellow-green'], 'opal': [C.white, 'multicolor'], 'white-opal': [C.white, 'multicolor'], 'black-opal': [C.black, 'multicolor'],
  'fire-opal': [C.orange, 'orange'], 'boulder-opal': [C.brown, 'multicolor'], 'crystal-opal': [C.white, 'multicolor'], 'jade': [C.emerald, 'green'],
  'jadeite': [C.emerald, 'green'], 'nephrite': [C.emerald, 'green'], 'lapis-lazuli': [C.lapis, 'blue'], 'turquoise': [C.teal, 'blue-green'],
}

// Merge "Quartz" (family) and "Quartz" (gem): one node, so breadcrumbs never read Quartz › Quartz.
const isMerged = (n) => n.slug.endsWith('-family') && research.nodes.some((m) => m.slug === n.slug.replace(/-family$/, ''))
const reparent = (slug) => (slug && slug.endsWith('-family') ? slug.replace(/-family$/, '') : slug)

const review = []
const nodes = []
research.nodes.forEach((n, i) => {
  if (isMerged(n)) return
  const familyTwin = research.nodes.some((m) => m.slug === `${n.slug}-family`)
  const parent = familyTwin ? null : reparent(n.parent)
  const ok = confirmed(n)
  if (n.foundInPakistan && !ok) review.push({ name: n.name, source: n.pakistanSource, note: n.note })
  const sources = [...new Set([...(n.sources ?? []), ...(ok && n.pakistanSource ? [n.pakistanSource] : [])])]
  const [color, colorFamily] = COLORS[n.slug] ?? []
  nodes.push({
    name: n.name,
    slug: n.slug,
    level: familyTwin ? 'family' : n.level,
    parent,
    menuGem: Boolean(n.menuGem),
    aliases: n.aliases ?? [],
    species: n.species ?? null,
    foundInPakistan: ok,
    sources,
    color: color ?? null,
    colorFamily: colorFamily ?? null,
    order: (i + 1) * 10,
  })
})

// A family or gem is found in Pakistan if something beneath it is
for (let pass = 0; pass < 3; pass++) {
  for (const n of nodes) {
    if (nodes.some((c) => c.parent === n.slug && c.foundInPakistan)) n.foundInPakistan = true
  }
}

// Collector species that are not in the tree yet, under one family (B1)
const slugify = (name) =>
  name
    .replace(/\(.*?\)/g, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
const known = new Set(nodes.map((n) => n.slug))
nodes.push({
  name: 'Mineral specimens',
  slug: 'mineral-specimens',
  level: 'family',
  parent: null,
  menuGem: false,
  aliases: [],
  species: null,
  foundInPakistan: false,
  sources: [],
  color: C.mist,
  colorFamily: null,
  order: 9000,
})
research.specimens.forEach((s, i) => {
  const slug = slugify(s.name)
  if (known.has(slug) || research.nodes.some((n) => n.slug === `${slug}-family`)) return
  if (s.foundInPakistan) review.push({ name: s.name, source: s.pakistanSource, note: s.note })
  nodes.push({
    name: s.name.replace(/\s*\(([^)]*)\)$/, (m, p) => (/^(Ce|Y|La)$/.test(p) ? m : '')),
    slug,
    level: 'gem',
    parent: 'mineral-specimens',
    menuGem: false,
    aliases: [],
    species: s.species ?? null,
    foundInPakistan: false,
    sources: [s.mindat].filter(Boolean),
    color: C.mist,
    colorFamily: null,
    order: 9000 + (i + 1) * 10,
  })
})

// Categories collectors look for that the main research did not cover (docs/research/taxonomy-extra.json)
const extra = JSON.parse(fs.readFileSync('docs/research/taxonomy-extra.json', 'utf8'))
const taken = new Set(nodes.map((n) => n.slug))
extra.nodes.forEach((n, i) => {
  if (taken.has(n.slug)) return
  nodes.push({
    name: n.name,
    slug: n.slug,
    level: n.level,
    parent: n.parent,
    menuGem: false,
    aliases: n.aliases ?? [],
    species: n.species ?? null,
    foundInPakistan: false,
    sources: extra.dealerSources,
    color: COLORS[n.slug]?.[0] ?? (n.parent === 'mineral-specimens' ? C.mist : null),
    colorFamily: null,
    order: 9500 + (i + 1) * 10,
  })
})

// Parents always before children, so the seed can link them in one pass
const ordered = []
const add = (parent) => {
  for (const n of nodes.filter((x) => x.parent === parent)) {
    ordered.push(n)
    add(n.slug)
  }
}
add(null)
if (ordered.length !== nodes.length) throw new Error(`orphans: ${nodes.length - ordered.length}`)
const slugs = new Set(ordered.map((n) => n.slug))
if (slugs.size !== ordered.length) throw new Error('duplicate slugs')
for (const g of OWNER_FACTS) if (!slugs.has(g)) throw new Error(`missing ${g}`)

fs.writeFileSync('src/seed/taxonomy-data.json', JSON.stringify({ researched: research.researched, nodes: ordered }, null, 1) + '\n')

review.sort((a, b) => a.name.localeCompare(b.name))
fs.writeFileSync(
  'docs/research/pakistan-review.md',
  `# "Found in Pakistan": claims waiting for the owner

The site shows "Found in Pakistan" only for your own origin facts and for sources that were actually opened and read. The ${review.length} claims below rest on Mindat search excerpts: Mindat blocks automated reading, so nobody has read these pages yet.

**To confirm one:**
1. Open the link in your browser and check that the page lists the mineral from Pakistan.
2. In the admin: **Catalog setup → Gems & types** → open it → tick **Found in Pakistan** → **Save**.

Claims not ticked simply stay off the "Found in Pakistan" filter. Nothing is shown wrongly in the meantime.

| Name | Link to check | Research note |
|---|---|---|
${review.map((r) => `| ${r.name} | ${r.source ?? ''} | ${(r.note ?? '').replace(/\|/g, '/').replace(/\n/g, ' ')} |`).join('\n')}
`,
)
console.log(`${ordered.length} nodes; found in Pakistan: ${ordered.filter((n) => n.foundInPakistan).map((n) => n.slug).join(', ')}`)
console.log(`${review.length} claims on the review list`)
