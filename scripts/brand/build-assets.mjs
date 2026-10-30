// Builds the brand pattern and icons:
//  - public/brand/contours-*.svg: stylized Karakoram topographic contour lines
//    (a deterministic height field with one dominant summit and ridges,
//    traced with marching squares; no real map data, no borders)
//  - public/favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png
//
// Usage: node scripts/brand/build-assets.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const out = (p) => path.join(root, p)

// ── Height field ─────────────────────────────────────────────────────
function mulberry32(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(8611)
const G = 64
const lattice = Array.from({ length: G * G }, () => rand())
const smooth = (t) => t * t * (3 - 2 * t)
function valueNoise(x, y) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = smooth(x - xi)
  const yf = smooth(y - yi)
  const at = (i, j) => lattice[(((j % G) + G) % G) * G + (((i % G) + G) % G)]
  const a = at(xi, yi)
  const b = at(xi + 1, yi)
  const c = at(xi, yi + 1)
  const d = at(xi + 1, yi + 1)
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf
}
function fbm(x, y) {
  let sum = 0
  let amp = 0.5
  let f = 1
  for (let o = 0; o < 5; o++) {
    sum += amp * valueNoise(x * f, y * f)
    f *= 2.03
    amp *= 0.5
  }
  return sum
}
const W = 1600
const H = 1000
const peaks = [
  // x, y, height, spread: one dominant summit, a second massif, ridges
  [930, 430, 1.25, 230],
  [1180, 330, 0.75, 170],
  [620, 560, 0.6, 210],
  [1350, 620, 0.5, 190],
  [300, 380, 0.45, 220],
]
function height(x, y) {
  let h = fbm(x / 260, y / 260) * 0.9
  for (const [px, py, ph, s] of peaks) {
    const dx = x - px
    const dy = (y - py) * 1.25
    h += ph * Math.exp(-(dx * dx + dy * dy) / (2 * s * s))
  }
  // A long ridge, like a glacier valley wall, running across the field
  const ridge = Math.exp(-(((y - 0.18 * x - 520) / 120) ** 2)) * 0.25
  return h + ridge
}

// ── Marching squares ─────────────────────────────────────────────────
const STEP = 8
const nx = Math.floor(W / STEP) + 1
const ny = Math.floor(H / STEP) + 1
const field = new Float64Array(nx * ny)
let hmin = Infinity
let hmax = -Infinity
for (let j = 0; j < ny; j++)
  for (let i = 0; i < nx; i++) {
    const v = height(i * STEP, j * STEP)
    field[j * nx + i] = v
    hmin = Math.min(hmin, v)
    hmax = Math.max(hmax, v)
  }

function contour(level) {
  const segs = []
  const lerp = (a, b, va, vb) => a + ((level - va) / (vb - va)) * (b - a)
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const v0 = field[j * nx + i]
      const v1 = field[j * nx + i + 1]
      const v2 = field[(j + 1) * nx + i + 1]
      const v3 = field[(j + 1) * nx + i]
      const x = i * STEP
      const y = j * STEP
      const idx = (v0 > level) | ((v1 > level) << 1) | ((v2 > level) << 2) | ((v3 > level) << 3)
      if (idx === 0 || idx === 15) continue
      const e = {
        t: [lerp(x, x + STEP, v0, v1), y],
        r: [x + STEP, lerp(y, y + STEP, v1, v2)],
        b: [lerp(x, x + STEP, v3, v2), y + STEP],
        l: [x, lerp(y, y + STEP, v0, v3)],
      }
      const table = {
        1: [['l', 't']], 2: [['t', 'r']], 3: [['l', 'r']], 4: [['r', 'b']],
        5: [['l', 't'], ['r', 'b']], 6: [['t', 'b']], 7: [['l', 'b']], 8: [['b', 'l']],
        9: [['b', 't']], 10: [['t', 'r'], ['b', 'l']], 11: [['b', 'r']], 12: [['r', 'l']],
        13: [['r', 't']], 14: [['t', 'l']],
      }
      for (const [a, b] of table[idx]) segs.push([e[a], e[b]])
    }
  // Join segments into polylines
  const key = (p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`
  const byStart = new Map()
  for (const s of segs) {
    const k = key(s[0])
    if (!byStart.has(k)) byStart.set(k, [])
    byStart.get(k).push(s)
  }
  const used = new Set()
  const lines = []
  for (const s of segs) {
    if (used.has(s)) continue
    used.add(s)
    const line = [s[0], s[1]]
    for (;;) {
      const next = (byStart.get(key(line[line.length - 1])) || []).find((n) => !used.has(n))
      if (!next) break
      used.add(next)
      line.push(next[1])
    }
    if (line.length > 6) lines.push(line)
  }
  return lines
}

function chaikin(pts) {
  const r = [pts[0]]
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i]
    const [bx, by] = pts[i + 1]
    r.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75])
  }
  r.push(pts[pts.length - 1])
  return r
}
function simplify(pts, tol = 2.6) {
  // Drop points that barely change direction (keeps files small)
  const res = [pts[0]]
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = res[res.length - 1]
    const [x, y] = pts[i]
    if (Math.hypot(x - px, y - py) >= tol * 3) res.push(pts[i])
  }
  res.push(pts[pts.length - 1])
  return res
}

const LEVELS = 22
let paths = ''
let indexPaths = ''
for (let l = 1; l < LEVELS; l++) {
  const level = hmin + ((hmax - hmin) * l) / LEVELS
  const d = contour(level)
    .map((line) => simplify(chaikin(line)))
    .map((pts) => 'M' + pts.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L'))
    .join('')
  if (!d) continue
  // Every fifth line is an "index contour", drawn a little stronger, as on real maps
  if (l % 5 === 0) indexPaths += d
  else paths += d
}

function contourSvg(color, opacity, indexOpacity) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="${color}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"><path stroke-opacity="${opacity}" stroke-width="1" d="${paths}"/><path stroke-opacity="${indexOpacity}" stroke-width="1.4" d="${indexPaths}"/></g></svg>\n`
}

fs.mkdirSync(out('public/brand'), { recursive: true })
fs.writeFileSync(out('public/brand/contours-ivory.svg'), contourSvg('#F3EEE5', 0.07, 0.12))
fs.writeFileSync(out('public/brand/contours-gold.svg'), contourSvg('#C6A15B', 0.16, 0.28))
fs.writeFileSync(out('public/brand/contours-ink.svg'), contourSvg('#17161A', 0.08, 0.14))

// ── Icons ────────────────────────────────────────────────────────────
const facets = [
  ['4,30 13,22 17,20 23,6 16,30', '#E4C88F'],
  ['23,6 16,30 30,30', '#C6A15B'],
  ['23,6 29,14 33,17 44,30 30,30', '#8E6A2E'],
  ['4,30 16,30 24,44', '#7A5C26'],
  ['16,30 30,30 24,44', '#D7B574'],
  ['30,30 44,30 24,44', '#A88343'],
]
const iconSvg = (pad) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#0A0A0C" d="M0 0H40L48 8V48H0Z"/><g transform="translate(${pad} ${pad - 1}) scale(${(48 - pad * 2) / 48})" stroke="#0A0A0C" stroke-width="0.9" stroke-linejoin="round">${facets.map(([p, c]) => `<polygon points="${p}" fill="${c}"/>`).join('')}</g></svg>\n`

fs.writeFileSync(out('public/favicon.svg'), iconSvg(2))
const png = (size, pad) => sharp(Buffer.from(iconSvg(pad)), { density: 1200 }).resize(size, size).png().toBuffer()
fs.writeFileSync(out('public/apple-touch-icon.png'), await png(180, 7))
fs.writeFileSync(out('public/icon-192.png'), await png(192, 7))
fs.writeFileSync(out('public/icon-512.png'), await png(512, 7))

// favicon.ico with embedded 16, 32 and 48 px PNGs
const sizes = [16, 32, 48]
const images = await Promise.all(sizes.map((s) => png(s, 1)))
const header = Buffer.alloc(6 + 16 * sizes.length)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
let offset = header.length
sizes.forEach((s, i) => {
  const o = 6 + i * 16
  header.writeUInt8(s, o)
  header.writeUInt8(s, o + 1)
  header.writeUInt16LE(1, o + 4)
  header.writeUInt16LE(32, o + 6)
  header.writeUInt32LE(images[i].length, o + 8)
  header.writeUInt32LE(offset, o + 12)
  offset += images[i].length
})
fs.writeFileSync(out('public/favicon.ico'), Buffer.concat([header, ...images]))

const kb = (p) => (fs.statSync(out(p)).size / 1024).toFixed(1) + ' KB'
console.log('contours-ivory.svg', kb('public/brand/contours-ivory.svg'))
console.log('favicon.ico', kb('public/favicon.ico'))
