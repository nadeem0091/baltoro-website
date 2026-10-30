import { gemArt, type GemArtInput } from './gem-art'

/** The placeholder drawing as an SVG string (for share images and PDFs, where React can't render). */
export function gemArtSvg(input: GemArtInput): string {
  const art = gemArt(input)
  const defs = art.domes
    .map(
      (d, i) =>
        `<radialGradient id="d${i}" cx="0.36" cy="0.3" r="0.78"><stop offset="0" stop-color="${d.light}"/><stop offset="0.38" stop-color="${d.base}"/><stop offset="1" stop-color="${d.dark}"/></radialGradient>`,
    )
    .join('')
  const ellipses = art.ellipses
    .map((e) => `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="${e.fill}" opacity="${e.opacity ?? 1}"/>`)
    .join('')
  const polys = art.polys.map((p) => `<polygon points="${p.points}" fill="${p.fill}"/>`).join('')
  const domes = art.domes
    .map(
      (d, i) =>
        `<ellipse cx="${d.cx}" cy="${d.cy}" rx="${d.rx}" ry="${d.ry}" fill="url(#d${i})"/><ellipse cx="${d.cx - d.rx * 0.32}" cy="${d.cy - d.ry * 0.42}" rx="${d.rx * 0.22}" ry="${d.ry * 0.1}" fill="#fffaf0" opacity="0.5"/>`,
    )
    .join('')
  const lines = art.lines
    .map((l) => `<path d="${l.d}" fill="none" stroke="${l.stroke}" stroke-width="${l.width}" stroke-opacity="${l.opacity}"/>`)
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs>${defs}</defs>${ellipses}<g stroke="${art.edge}" stroke-opacity="0.32" stroke-width="0.7" stroke-linejoin="round">${polys}</g>${domes}${lines}</svg>`
}
