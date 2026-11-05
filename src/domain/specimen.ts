/**
 * Collector size classes for mineral specimens (Update 02+03 B1), by largest dimension.
 * Sources disagree (docs/research/taxonomy.md): thumbnail and miniature follow the competition
 * cube rules (2.5 cm, 5 cm); small cabinet the 10 cm dealer limit; cabinet up to Mikon's 30 cm
 * "large cabinet" limit. No source gives a number for museum, so here it is anything larger.
 */
export type SizeClass = 'thumbnail' | 'miniature' | 'small-cabinet' | 'cabinet' | 'museum'

export const SIZE_CLASSES: { value: SizeClass; label: string; upToMm: number | null }[] = [
  { value: 'thumbnail', label: 'Thumbnail', upToMm: 25 },
  { value: 'miniature', label: 'Miniature', upToMm: 50 },
  { value: 'small-cabinet', label: 'Small cabinet', upToMm: 100 },
  { value: 'cabinet', label: 'Cabinet', upToMm: 300 },
  { value: 'museum', label: 'Museum', upToMm: null },
]

/** The class for a specimen's dimensions in millimeters, or null when there are none. */
export function specimenSizeClass(dimensionsMm: (number | null | undefined)[]): SizeClass | null {
  const largest = Math.max(0, ...dimensionsMm.map((n) => n ?? 0))
  if (largest <= 0) return null
  return SIZE_CLASSES.find((c) => c.upToMm === null || largest <= c.upToMm)?.value ?? null
}

export const sizeClassLabel = (value: string | null | undefined) => SIZE_CLASSES.find((c) => c.value === value)?.label ?? null
