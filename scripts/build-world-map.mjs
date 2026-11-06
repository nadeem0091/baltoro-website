// Draws the world map for the origins explorer once, as a small static SVG (Update 02+03 D).
// Land and coastlines only, from Natural Earth (public domain) via the world-atlas package:
// no political borders, no tile service. Equal Earth projection, Antarctica left out.
//
//   node scripts/build-world-map.mjs
//
// Writes public/maps/world.svg (the drawing) and src/components/maps/world-frame.json
// (its scale and offset, so src/domain/geo.ts can place markers on it exactly).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { geoEqualEarth, geoGraticule, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const topo = JSON.parse(readFileSync(join(root, 'node_modules/world-atlas/land-110m.json'), 'utf8'))
const land = feature(topo, topo.objects.land)

// Leave Antarctica out: nothing is mined there and it takes a third of the height
const polys = land.features.flatMap((f) =>
  f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates],
)
const kept = polys.filter((p) => Math.max(...p[0].map((c) => c[1])) > -58)
const world = { type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: kept } }

const width = 1000
const projection = geoEqualEarth().fitWidth(width, world)
const bounds = geoPath(projection).bounds(world)
const height = Math.ceil(bounds[1][1] - bounds[0][1] + 8)
projection.translate([projection.translate()[0], projection.translate()[1] - bounds[0][1] + 4])

const path = geoPath(projection).digits(1)
const landD = path(world)
const gratD = path(geoGraticule().step([30, 30]).extentMajor([[-180, -56], [180, 84]])())
// A finer grid, shown only when zoomed in (inland places have no coastline nearby)
const fineD = path(geoGraticule().step([5, 5]).extentMajor([[-180, -56], [180, 84]]).precision(5)())

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
<!-- Land: Natural Earth 1:110m (public domain), via world-atlas. Equal Earth projection. -->
<defs><path id="land" d="${landD}" vector-effect="non-scaling-stroke"/></defs>
<g id="world" stroke-linejoin="round">
<path d="${gratD}" fill="none" stroke="#A9A9B4" stroke-opacity="0.07" stroke-width="0.6" vector-effect="non-scaling-stroke"/>
<use href="#land" fill="none" stroke="#C6A15B" stroke-opacity="0.06" stroke-width="7" vector-effect="non-scaling-stroke"/>
<use href="#land" fill="none" stroke="#C6A15B" stroke-opacity="0.1" stroke-width="3.2" vector-effect="non-scaling-stroke"/>
<use href="#land" fill="#17171C" stroke="#C6A15B" stroke-opacity="0.55" stroke-width="0.7" vector-effect="non-scaling-stroke"/>
</g>
<g id="fine"><path d="${fineD}" fill="none" stroke="#C6A15B" stroke-opacity="0.16" stroke-width="0.6" stroke-dasharray="1 3" vector-effect="non-scaling-stroke"/></g>
</svg>
`

const [tx, ty] = projection.translate()
const frame = { width, height, scale: Math.round(projection.scale() * 1e6) / 1e6, tx: Math.round(tx * 1e6) / 1e6, ty: Math.round(ty * 1e6) / 1e6 }

mkdirSync(join(root, 'public/maps'), { recursive: true })
mkdirSync(join(root, 'src/components/maps'), { recursive: true })
writeFileSync(join(root, 'public/maps/world.svg'), svg)
writeFileSync(join(root, 'src/components/maps/world-frame.json'), JSON.stringify(frame, null, 2) + '\n')
console.log(`world.svg: ${(svg.length / 1024).toFixed(1)} KB, frame`, frame)
