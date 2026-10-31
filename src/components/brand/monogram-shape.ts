/**
 * The BALTORO monogram: K2's ridgeline (summit, shoulders) forms the crown of a
 * cut gem; below the girdle sits the pavilion. Drawn on a 48-unit grid with
 * few, large facets so it stays crisp at 16 px.
 */
export const MONOGRAM_FACETS = {
  crownLeft: '4,30 13,22 17,20 23,6 16,30',
  crownTable: '23,6 16,30 30,30',
  crownRight: '23,6 29,14 33,17 44,30 30,30',
  pavilionLeft: '4,30 16,30 24,44',
  pavilionCenter: '16,30 30,30 24,44',
  pavilionRight: '30,30 44,30 24,44',
} as const

export const MONOGRAM_TONES = {
  crownLeft: '#E4C88F',
  crownTable: '#C6A15B',
  crownRight: '#8E6A2E',
  pavilionLeft: '#7A5C26',
  pavilionCenter: '#D7B574',
  pavilionRight: '#A88343',
} as const
