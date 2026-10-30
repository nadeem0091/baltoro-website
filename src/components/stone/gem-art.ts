import { GEM_ART_SHAPES, type StoneForm } from './gem-art-options'

/**
 * Generates the faceted SVG placeholder used when a stone has no photo
 * (spec 4.7). Pure function, deterministic per seed, server-renderable.
 *
 * Canvas is 400 × 500 (the 4:5 card ratio); the stone sits slightly above
 * center, lit from the top-left like a single spotlight.
 */

export type GemArtShape = (typeof GEM_ART_SHAPES)[number]
export type GemArtForm = StoneForm

export type GemArtInput = {
  form: GemArtForm
  shape?: GemArtShape | null
  color: string // hex
  seed?: string
}

export type Poly = { points: string; fill: string; stroke?: string }
export type Ellipse = { cx: number; cy: number; rx: number; ry: number; fill: string; opacity?: number }
export type GemArt = {
  polys: Poly[]
  ellipses: Ellipse[]
  /** Facet edge color */
  edge: string
  /** Dome shading for cabochons/beads/carvings, drawn with a radial gradient */
  domes: { cx: number; cy: number; rx: number; ry: number; base: string; light: string; dark: string }[]
  lines: { d: string; stroke: string; width: number; opacity: number }[]
}

export type Pt = [number, number]

// ── Utilities ─────────────────────────────────────────────────────────

function hashSeed(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
function rng(seed: number) {
  let a = seed || 1
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(full.slice(0, 6), 16)
  if (Number.isNaN(n)) return [127, 207, 214]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const toHex = ([r, g, b]: [number, number, number]) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
const mix = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

/** Brightness 0..1 → a tone of the gem color, from deep shadow to near-white flash */
function toneFactory(color: string) {
  const base = hexToRgb(color)
  const black: [number, number, number] = [6, 6, 9]
  const white: [number, number, number] = [255, 252, 246]
  const deep = mix(base, black, 0.72)
  return (b: number) => {
    const v = Math.max(0, Math.min(1, b))
    if (v < 0.55) return toHex(mix(deep, base, v / 0.55))
    return toHex(mix(base, white, ((v - 0.55) / 0.45) * 0.72))
  }
}

const fmt = (pts: Pt[]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
const centroid = (pts: Pt[]): Pt => {
  let x = 0
  let y = 0
  for (const p of pts) {
    x += p[0]
    y += p[1]
  }
  return [x / pts.length, y / pts.length]
}

// ── Outlines (unit space, center 0,0, roughly −1..1) ─────────────────

function sample(fn: (t: number) => Pt, n = 180): Pt[] {
  return Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2))
}

export function outlineFor(shape: GemArtShape): Pt[] {
  switch (shape) {
    case 'round':
      return sample((t) => [Math.sin(t), -Math.cos(t)])
    case 'oval':
      return sample((t) => [0.76 * Math.sin(t), -Math.cos(t)])
    case 'cushion':
    case 'fancy':
    case 'freeform': {
      const n = shape === 'cushion' ? 3.4 : 2.6
      const ax = shape === 'cushion' ? 0.92 : 0.84
      return sample((t) => {
        const c = Math.cos(t)
        const s = Math.sin(t)
        const r = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n)
        return [ax * r * s, -r * c]
      })
    }
    case 'pear':
      return sample((t) => [0.74 * Math.sin(t) * Math.pow(Math.sin(t / 2), 0.85), -Math.cos(t) * 1.04 + 0.04])
    case 'marquise': {
      const a = 0.5
      const R = (1 + a * a) / (2 * a)
      const pts: Pt[] = []
      for (let i = 0; i <= 90; i++) {
        const y = -1 + (2 * i) / 90
        pts.push([Math.sqrt(Math.max(0, R * R - y * y)) - (R - a), y])
      }
      for (let i = 89; i > 0; i--) {
        const y = -1 + (2 * i) / 90
        pts.push([-(Math.sqrt(Math.max(0, R * R - y * y)) - (R - a)), y])
      }
      return pts
    }
    case 'heart':
      return sample((t) => {
        const x = 16 * Math.pow(Math.sin(t), 3)
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
        return [x / 17, -y / 16 + 0.18]
      })
    case 'trillion':
      return sample((t) => {
        const seg = (2 * Math.PI) / 3
        const local = ((t % seg) + seg) % seg - seg / 2
        const tri = 0.5 / Math.cos(local)
        const r = 0.12 + tri * 0.92
        return [r * Math.sin(t), -r * Math.cos(t) + 0.14]
      })
    case 'square':
    case 'radiant':
    case 'asscher':
    case 'emerald':
    case 'baguette': {
      const [w, h, c] = rectSpec(shape)
      return [
        [-w + c, -h],
        [w - c, -h],
        [w, -h + c],
        [w, h - c],
        [w - c, h],
        [-w + c, h],
        [-w, h - c],
        [-w, -h + c],
      ]
    }
  }
}

function rectSpec(shape: GemArtShape): [number, number, number] {
  switch (shape) {
    case 'emerald':
      return [0.7, 1, 0.2]
    case 'baguette':
      return [0.42, 1, 0.02]
    case 'asscher':
      return [0.86, 0.86, 0.26]
    case 'radiant':
      return [0.74, 0.98, 0.16]
    default:
      return [0.86, 0.86, 0.04]
  }
}

/** Where a ray from the center at angle θ (0 = up, clockwise) leaves the outline */
function rayHit(outline: Pt[], theta: number): Pt {
  const dx = Math.sin(theta)
  const dy = -Math.cos(theta)
  let best = 0
  for (let i = 0; i < outline.length; i++) {
    const [x1, y1] = outline[i]
    const [x2, y2] = outline[(i + 1) % outline.length]
    const ex = x2 - x1
    const ey = y2 - y1
    const den = dx * ey - dy * ex
    if (Math.abs(den) < 1e-9) continue
    const t = (x1 * ey - y1 * ex) / den
    const u = (x1 * dy - y1 * dx) / den
    if (t > 0 && u >= 0 && u <= 1 && t > best) best = t
  }
  return [dx * best, dy * best]
}

// ── Cuts ──────────────────────────────────────────────────────────────

type Builder = { polys: Poly[]; tone: (b: number) => string; rand: () => number }
const LIGHT: Pt = [-0.62, -0.78] // top-left

function lit(b: Builder, pts: Pt[], ring: number) {
  const [cx, cy] = centroid(pts)
  const len = Math.hypot(cx, cy) || 1
  const facing = (cx / len) * LIGHT[0] + (cy / len) * LIGHT[1]
  let v = 0.5 + facing * 0.28 * ring + (b.rand() - 0.5) * 0.36
  if (b.rand() < 0.07) v = 0.94 + b.rand() * 0.06 // occasional flash
  if (b.rand() < 0.08) v = 0.08 + b.rand() * 0.1 // occasional deep extinction
  return v
}

function brilliant(b: Builder, outline: Pt[], place: (p: Pt) => Pt) {
  const N = 8
  const step = (Math.PI * 2) / N
  const at = (theta: number, f: number): Pt => {
    const [x, y] = rayHit(outline, theta)
    return [x * f, y * f]
  }
  const girdleArc = (a: number, z: number): Pt[] => {
    const pts: Pt[] = []
    const n = 6
    for (let i = 0; i <= n; i++) pts.push(at(a + ((z - a) * i) / n, 1))
    return pts
  }
  const table = (k: number) => at(k * step + step / 2, 0.5)
  const star = (k: number) => at(k * step, 0.74)
  const push = (pts: Pt[], ring: number) =>
    b.polys.push({ points: fmt(pts.map(place)), fill: b.tone(lit(b, pts, ring)) })

  // Table
  const tablePts = Array.from({ length: N }, (_, k) => table(k))
  b.polys.push({ points: fmt(tablePts.map(place)), fill: b.tone(0.62 + b.rand() * 0.12) })
  for (let k = 0; k < N; k++) {
    // Star facet
    push([table(k - 1), table(k), star(k)], 0.6)
    // Bezel (kite)
    push([table(k), star(k), at(k * step + step / 2, 1), star(k + 1)], 1)
    // Upper girdle facets (two per main)
    push([star(k), ...girdleArc(k * step - step / 2, k * step)], 1.2)
    push([star(k), ...girdleArc(k * step, k * step + step / 2)], 1.2)
  }
}

function stepCut(b: Builder, shape: GemArtShape, place: (p: Pt) => Pt) {
  const [w, h, c] = rectSpec(shape)
  // Crown steps, then the pavilion steps reflected through the table ("hall of mirrors")
  const rings =
    shape === 'baguette' ? [1, 0.86, 0.72, 0.6, 0.48] : [1, 0.89, 0.78, 0.67, 0.56, 0.45, 0.34, 0.24]
  const oct = (s: number): Pt[] => {
    const ws = w - (1 - s) * Math.min(w, h) * 1.05
    const hs = h - (1 - s) * Math.min(w, h) * 1.05
    const cs = c * s
    return [
      [-ws + cs, -hs],
      [ws - cs, -hs],
      [ws, -hs + cs],
      [ws, hs - cs],
      [ws - cs, hs],
      [-ws + cs, hs],
      [-ws, hs - cs],
      [-ws, -hs + cs],
    ]
  }
  for (let r = 0; r < rings.length - 1; r++) {
    const outer = oct(rings[r])
    const inner = oct(rings[r + 1])
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      const pts: Pt[] = [outer[i], outer[j], inner[j], inner[i]]
      const crown = r < 3
      const v = crown
        ? lit(b, pts, 1.3) + (r % 2 === 0 ? 0.08 : -0.08)
        : 0.5 + (r % 2 === 0 ? 0.16 : -0.14) + (b.rand() - 0.5) * 0.12
      b.polys.push({ points: fmt(pts.map(place)), fill: b.tone(v) })
    }
  }
  const tablePts = oct(rings[rings.length - 1])
  b.polys.push({ points: fmt(tablePts.map(place)), fill: b.tone(0.6 + b.rand() * 0.1) })
}

function roughCrystal(b: Builder, place: (p: Pt) => Pt) {
  // Irregular convex hull, broken into matte facets from an off-center apex
  const n = 9
  const pts: Pt[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (b.rand() - 0.5) * 0.5
    const r = 0.72 + b.rand() * 0.3
    pts.push([Math.sin(a) * r * 0.92, -Math.cos(a) * r])
  }
  const apex: Pt = [-0.18 + b.rand() * 0.1, -0.22 + b.rand() * 0.1]
  for (let i = 0; i < n; i++) {
    const tri: Pt[] = [apex, pts[i], pts[(i + 1) % n]]
    b.polys.push({ points: fmt(tri.map(place)), fill: b.tone(lit(b, tri, 1.4) * 0.82) })
  }
}

function specimen(b: Builder, place: (p: Pt) => Pt, matrix: string) {
  // Matrix (host rock) and a hexagonal prism crystal standing on it
  const rock: Pt[] = [
    [-0.95, 0.72],
    [-0.7, 0.5],
    [-0.3, 0.46],
    [0.15, 0.52],
    [0.6, 0.42],
    [0.95, 0.66],
    [0.8, 0.98],
    [-0.85, 1],
  ]
  b.polys.push({ points: fmt(rock.map(place)), fill: matrix })
  const prism = (x: number, base: number, top: number, wd: number, lean: number) => {
    const xl = x - wd
    const xr = x + wd
    const faces: Pt[][] = [
      [
        [xl, base],
        [xl + lean, top],
        [x - wd * 0.35 + lean, top - 0.05],
        [x - wd * 0.35, base + 0.04],
      ],
      [
        [x - wd * 0.35, base + 0.04],
        [x - wd * 0.35 + lean, top - 0.05],
        [x + wd * 0.35 + lean, top - 0.05],
        [x + wd * 0.35, base + 0.04],
      ],
      [
        [x + wd * 0.35, base + 0.04],
        [x + wd * 0.35 + lean, top - 0.05],
        [xr + lean, top],
        [xr, base],
      ],
    ]
    const shades = [0.78, 0.55, 0.3]
    faces.forEach((f, i) =>
      b.polys.push({ points: fmt(f.map(place)), fill: b.tone(shades[i] + (b.rand() - 0.5) * 0.1) }),
    )
    // Flat termination (pinacoid), seen slightly from above
    const cap: Pt[] = [
      [xl + lean, top],
      [x - wd * 0.35 + lean, top - 0.05],
      [x + wd * 0.35 + lean, top - 0.05],
      [xr + lean, top],
      [x + wd * 0.35 + lean, top + 0.04],
      [x - wd * 0.35 + lean, top + 0.04],
    ]
    b.polys.push({ points: fmt(cap.map(place)), fill: b.tone(0.88) })
  }
  prism(0.34, 0.6, -0.12, 0.13, 0.08)
  prism(-0.05, 0.56, -0.98, 0.24, -0.04)
}

// ── Main ──────────────────────────────────────────────────────────────

export function gemArt({ form, shape, color, seed = 'baltoro' }: GemArtInput): GemArt {
  const rand = rng(hashSeed(seed + form + (shape ?? '')))
  const tone = toneFactory(color)
  const b: Builder = { polys: [], tone, rand }
  const art: GemArt = {
    polys: b.polys,
    ellipses: [],
    domes: [],
    lines: [],
    edge: toHex(mix(hexToRgb(color), [255, 252, 246], 0.55)),
  }
  const base = hexToRgb(color)
  const CX = 200
  const CY = 236
  const S = 128
  const place =
    (cx: number, cy: number, s: number) =>
    ([x, y]: Pt): Pt => [cx + x * s, cy + y * s]

  // Floor shadow under every stone
  art.ellipses.push({ cx: CX, cy: CY + S * 1.24, rx: S * 0.82, ry: S * 0.09, fill: '#000', opacity: 0.55 })

  const domeColors = (c: [number, number, number]) => ({
    base: toHex(c),
    light: toHex(mix(c, [255, 252, 246], 0.55)),
    dark: toHex(mix(c, [6, 6, 9], 0.7)),
  })

  switch (form) {
    case 'faceted': {
      const sh = shape ?? 'oval'
      if (sh === 'emerald' || sh === 'asscher' || sh === 'baguette') stepCut(b, sh, place(CX, CY, S))
      else brilliant(b, outlineFor(sh), place(CX, CY, S))
      break
    }
    case 'cabochon': {
      const ry = S * 0.98
      art.domes.push({ cx: CX, cy: CY, rx: S * 0.76, ry, ...domeColors(base) })
      break
    }
    case 'carving': {
      art.domes.push({ cx: CX, cy: CY, rx: S * 0.68, ry: S * 1.02, ...domeColors(base) })
      // A carved leaf: midrib and veins
      const vein = toHex(mix(base, [6, 6, 9], 0.55))
      let d = `M${CX} ${CY - S * 0.86}C${CX - 12} ${CY - S * 0.2} ${CX + 10} ${CY + S * 0.4} ${CX} ${CY + S * 0.92}`
      for (let i = 0; i < 5; i++) {
        const y = CY - S * 0.55 + i * S * 0.3
        d += `M${CX} ${y}Q${CX - S * 0.3} ${y - 10} ${CX - S * 0.5} ${y - 34}`
        d += `M${CX} ${y + 8}Q${CX + S * 0.3} ${y - 2} ${CX + S * 0.5} ${y - 26}`
      }
      art.lines.push({ d, stroke: vein, width: 2.2, opacity: 0.7 })
      break
    }
    case 'rough':
      roughCrystal(b, place(CX, CY, S))
      break
    case 'specimen':
      specimen(b, place(CX, CY, S), '#2a2a30')
      break
    case 'parcel': {
      const spots: [number, number, number][] = [
        [-0.5, -0.45, 0.36],
        [0.3, -0.55, 0.32],
        [-0.05, 0.02, 0.4],
        [0.62, 0.05, 0.3],
        [-0.62, 0.32, 0.31],
        [0.22, 0.6, 0.34],
        [-0.3, 0.75, 0.27],
        [0.75, 0.66, 0.24],
      ]
      const shapes: GemArtShape[] = ['oval', 'round', 'cushion', 'pear', 'oval', 'round', 'cushion', 'round']
      spots.forEach(([x, y, s], i) => {
        brilliant(b, outlineFor(shapes[i]), place(CX + x * S, CY + y * S, S * s))
      })
      break
    }
    case 'bead': {
      for (let i = 0; i < 5; i++) {
        const t = (i - 2) / 2
        const cx = CX + t * S * 0.78
        const cy = CY + t * t * S * 0.22 - S * 0.05
        const r = S * 0.36 * (1 - Math.abs(t) * 0.08)
        art.domes.push({ cx, cy, rx: r, ry: r, ...domeColors(mix(base, [6, 6, 9], (rand() - 0.5) * 0.2)) })
      }
      break
    }
  }
  return art
}
