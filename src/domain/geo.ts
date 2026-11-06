/**
 * Map math for the origins map (Update 02+03 Part D). Pure functions, no React or Payload.
 *
 * - Equal Earth projection (Šavrič, Patterson & Jenny 2018), the same formula d3-geo uses,
 *   so markers land exactly on the world drawing made by scripts/build-world-map.mjs.
 * - Localities are stored at area level only: coordinates rounded to 0.1° (about 10 km).
 * - Screen-space clustering for when the map is zoomed out.
 */

const A1 = 1.340264
const A2 = -0.081106
const A3 = 0.000893
const A4 = 0.003796
const M = Math.sqrt(3) / 2
const RAD = Math.PI / 180

/** Raw Equal Earth: longitude/latitude in degrees → unscaled x/y (y up). */
export function equalEarthRaw(lng: number, lat: number): [number, number] {
  const theta = Math.asin(M * Math.sin(lat * RAD))
  const t2 = theta * theta
  const t6 = t2 * t2 * t2
  const x = (lng * RAD * Math.cos(theta)) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)))
  const y = theta * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
  return [x, y]
}

/** Inverse of equalEarthRaw (Newton's method), for "tap on the map to place it". */
export function equalEarthInverse(x: number, y: number): [number, number] {
  let theta = y
  for (let i = 0; i < 12; i++) {
    const t2 = theta * theta
    const t6 = t2 * t2 * t2
    const fy = theta * (A1 + A2 * t2 + t6 * (A3 + A4 * t2)) - y
    const fpy = A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)
    const delta = fy / fpy
    theta -= delta
    if (Math.abs(delta) < 1e-12) break
  }
  const t2 = theta * theta
  const t6 = t2 * t2 * t2
  const lng = (M * x * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2))) / Math.cos(theta)
  const lat = Math.asin(Math.sin(theta) / M)
  return [lng / RAD, lat / RAD]
}

/** How the world drawing was scaled: written by scripts/build-world-map.mjs. */
export type MapFrame = { width: number; height: number; scale: number; tx: number; ty: number }

/** Longitude/latitude → a point on the drawing (0..width, 0..height, y down). */
export function project(frame: MapFrame, lng: number, lat: number): { x: number; y: number } {
  const [rx, ry] = equalEarthRaw(lng, lat)
  return { x: frame.tx + frame.scale * rx, y: frame.ty - frame.scale * ry }
}

/** A point on the drawing → longitude/latitude, or null when it is off the globe. */
export function unproject(frame: MapFrame, x: number, y: number): { lng: number; lat: number } | null {
  const [lng, lat] = equalEarthInverse((x - frame.tx) / frame.scale, (frame.ty - y) / frame.scale)
  if (!Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lng) > 180 || Math.abs(lat) > 90) return null
  return { lng, lat }
}

/** Area level only: 0.1° is about 10 km. Exact mine points are never stored or shown. */
export const roundCoord = (v: number) => Math.round(v * 10) / 10

export const validLat = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= -90 && v <= 90
export const validLng = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= -180 && v <= 180

/**
 * The hand-drawn Gilgit-Baltistan map (home page) is a stylized drawing, not a projection.
 * This straight-line fit places a locality on it from its coordinates, matched to the
 * drawing's rivers and towns (Hunza, Skardu, Shigar). A per-origin override still wins.
 */
export const GB_BOUNDS = { west: 73.55, east: 77.15, north: 36.95, south: 34.3 }

export function gbPosition(lng: number, lat: number): { x: number; y: number } | null {
  const x = ((lng - GB_BOUNDS.west) / (GB_BOUNDS.east - GB_BOUNDS.west)) * 100
  const y = ((GB_BOUNDS.north - lat) / (GB_BOUNDS.north - GB_BOUNDS.south)) * 100
  if (x < 2 || x > 98 || y < 2 || y > 98) return null
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
}

export type ClusterInput = { id: string; x: number; y: number; weight: number }
export type Cluster = { ids: string[]; x: number; y: number; weight: number }

/**
 * Greedy screen-space clustering: the heaviest point claims every point within `radius`
 * of it. Positions are in the same units as radius (pixels on screen). Stable for equal input.
 */
export function cluster(points: ClusterInput[], radius: number): Cluster[] {
  const order = [...points].sort((a, b) => b.weight - a.weight || a.id.localeCompare(b.id))
  const used = new Set<string>()
  const out: Cluster[] = []
  const r2 = radius * radius
  for (const p of order) {
    if (used.has(p.id)) continue
    const members = order.filter((q) => !used.has(q.id) && (q.x - p.x) ** 2 + (q.y - p.y) ** 2 <= r2)
    for (const m of members) used.add(m.id)
    const n = members.length
    out.push({
      ids: members.map((m) => m.id),
      x: members.reduce((s, m) => s + m.x, 0) / n,
      y: members.reduce((s, m) => s + m.y, 0) / n,
      weight: members.reduce((s, m) => s + m.weight, 0),
    })
  }
  return out
}

/** The smallest box around some points, padded and kept at the map's aspect ratio. */
export function fitBox(
  pts: { x: number; y: number }[],
  frame: { width: number; height: number },
  opts: { pad?: number; minWidth?: number } = {},
): { x: number; y: number; w: number; h: number } {
  const pad = opts.pad ?? 0.25
  const minW = opts.minWidth ?? frame.width / 12
  const aspect = frame.height / frame.width
  if (!pts.length) return { x: 0, y: 0, w: frame.width, h: frame.height }
  const xs = pts.map((p) => p.x)
  const ys = pts.map((p) => p.y)
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  let w = Math.max((Math.max(...xs) - Math.min(...xs)) * (1 + pad * 2), minW)
  let h = (Math.max(...ys) - Math.min(...ys)) * (1 + pad * 2)
  if (h > w * aspect) w = h / aspect
  w = Math.min(w, frame.width)
  h = w * aspect
  const x = Math.min(Math.max(cx - w / 2, 0), frame.width - w)
  const y = Math.min(Math.max(cy - h / 2, 0), frame.height - h)
  return { x, y, w, h }
}
