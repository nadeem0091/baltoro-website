/** Formatting for gem data (shown in IBM Plex Mono). */

const trim = (n: number, digits: number) => n.toFixed(digits).replace(/\.?0+$/, '')

export function formatCarats(ct: number | null | undefined) {
  return typeof ct === 'number' ? `${ct.toFixed(2)} ct` : null
}

/** Stored in millimeters. Mineral specimens are measured in centimeters (Update 02+03 B1). */
export function formatDimensions(d: { length: number; width: number; depth?: number | null } | null, unit: 'mm' | 'cm' = 'mm') {
  if (!d) return null
  const parts = [d.length, d.width, d.depth].filter((n): n is number => typeof n === 'number' && n > 0)
  return `${parts.map((n) => trim(unit === 'cm' ? n / 10 : n, 1)).join(' × ')} ${unit}`
}

export function formatGrams(g: number | null | undefined) {
  return typeof g === 'number' ? `${trim(g, 1)} g` : null
}

/** "4.21 ct · 11.2 × 9.1 mm · Oval" (spec 7.2) */
export function keySpecs(s: {
  carats: number | null
  grams: number | null
  pieces: number | null
  dimensions: { length: number; width: number; depth: number | null } | null
  shapeName: string | null
}) {
  return [
    s.pieces && s.pieces > 1 ? `${s.pieces} pcs` : null,
    formatCarats(s.carats) ?? formatGrams(s.grams),
    s.pieces && s.pieces > 1 ? null : formatDimensions(s.dimensions),
    s.shapeName,
  ]
    .filter(Boolean)
    .join(' · ')
}
