import { GEM_ART_SHAPES, STONE_FORMS } from './gem-art-options'
import { gemArt, type GemArtInput } from './gem-art'

/**
 * The faceted placeholder as a standalone SVG file, served (and cached for a year) from
 * /art/... so pages carry a short <img> instead of the drawing itself (Update 02+03 A1).
 * Bump ART_VERSION whenever the drawing code changes, so cached copies are replaced.
 */
export const ART_VERSION = 'v1'

const FORMS = new Set<string>(STONE_FORMS.map((f) => f.value))
const SHAPES = new Set<string>(GEM_ART_SHAPES)
const HEX = /^[0-9a-f]{6}$/i
const SEED = /^[\w-]{1,80}$/

/** Path of the placeholder image for a stone (or any gem drawing). */
export function gemArtPath({ form, shape, color, seed = 'baltoro' }: GemArtInput) {
  const hex = color.replace('#', '')
  const safeSeed = seed.replace(/[^\w-]/g, '-').slice(0, 80) || 'baltoro'
  return `/art/${ART_VERSION}/${form}/${shape ?? '-'}/${HEX.test(hex) ? hex.toLowerCase() : '9fd8df'}/${safeSeed}.svg`
}

/** Reads /art/... path segments back into drawing input; null when anything is invalid. */
export function parseGemArtPath(segments: string[]): GemArtInput | null {
  if (segments.length !== 5) return null
  const [version, form, shape, hex, file] = segments
  const seed = file.replace(/\.svg$/, '')
  if (version !== ART_VERSION || !FORMS.has(form) || !HEX.test(hex) || !SEED.test(seed)) return null
  if (shape !== '-' && !SHAPES.has(shape)) return null
  return {
    form: form as GemArtInput['form'],
    shape: shape === '-' ? null : (shape as GemArtInput['shape']),
    color: `#${hex}`,
    seed,
  }
}

const esc = (v: string | number) =>
  String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * The drawing as SVG text: served as a file by /art/... (with the soft glow behind the stone),
 * and used by share images and PDFs, where React can't render (`glow: false`: they draw their own background).
 */
export function gemArtSvg(input: GemArtInput, { glow = true }: { glow?: boolean } = {}): string {
  const art = gemArt(input)
  const out: string[] = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500"><defs>']
  art.domes.forEach((d, i) =>
    out.push(
      `<radialGradient id="d${i}" cx="0.36" cy="0.3" r="0.78"><stop offset="0" stop-color="${esc(d.light)}"/><stop offset="0.38" stop-color="${esc(d.base)}"/><stop offset="1" stop-color="${esc(d.dark)}"/></radialGradient>`,
    ),
  )
  const c = esc(input.color)
  if (glow) {
    out.push(
      `<radialGradient id="glow" cx="0.5" cy="0.47" r="0.5"><stop offset="0" stop-color="${c}" stop-opacity="0.32"/><stop offset="0.55" stop-color="${c}" stop-opacity="0.07"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>`,
      '<rect x="0" y="0" width="400" height="500" fill="url(#glow)"/>',
    )
  } else {
    out.push('</defs>')
  }
  for (const e of art.ellipses) {
    out.push(
      `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="${esc(e.fill)}"${e.opacity != null ? ` opacity="${e.opacity}"` : ''}/>`,
    )
  }
  out.push(`<g stroke="${esc(art.edge)}" stroke-opacity="0.32" stroke-width="0.7" stroke-linejoin="round">`)
  for (const p of art.polys) out.push(`<polygon points="${esc(p.points)}" fill="${esc(p.fill)}"/>`)
  out.push('</g>')
  art.domes.forEach((d, i) => {
    const hx = d.cx - d.rx * 0.32
    const hy = d.cy - d.ry * 0.42
    out.push(
      `<g><ellipse cx="${d.cx}" cy="${d.cy}" rx="${d.rx}" ry="${d.ry}" fill="url(#d${i})"/><ellipse cx="${hx}" cy="${hy}" rx="${d.rx * 0.22}" ry="${d.ry * 0.1}" fill="#fffaf0" opacity="0.5" transform="rotate(-28 ${hx} ${hy})"/></g>`,
    )
  })
  for (const l of art.lines) {
    out.push(
      `<path d="${esc(l.d)}" fill="none" stroke="${esc(l.stroke)}" stroke-width="${l.width}" stroke-opacity="${l.opacity}" stroke-linecap="round"/>`,
    )
  }
  out.push('</svg>')
  return out.join('')
}
