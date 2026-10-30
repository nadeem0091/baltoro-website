// Shared option lists for the placeholder art (used by Payload config and UI).
export const GEM_ART_SHAPES = [
  'round',
  'oval',
  'cushion',
  'emerald',
  'pear',
  'marquise',
  'heart',
  'trillion',
  'square',
  'baguette',
  'asscher',
  'radiant',
  'fancy',
  'freeform',
] as const

export const STONE_FORMS = [
  { value: 'faceted', label: 'Faceted', plural: 'Faceted stones', slug: 'faceted' },
  { value: 'cabochon', label: 'Cabochon', plural: 'Cabochons', slug: 'cabochons' },
  { value: 'rough', label: 'Rough', plural: 'Rough', slug: 'rough' },
  { value: 'specimen', label: 'Specimen', plural: 'Specimens', slug: 'specimens' },
  { value: 'parcel', label: 'Parcel', plural: 'Parcels & lots', slug: 'parcels' },
  { value: 'bead', label: 'Bead', plural: 'Beads', slug: 'beads' },
  { value: 'carving', label: 'Carving', plural: 'Carvings', slug: 'carvings' },
] as const

export type StoneForm = (typeof STONE_FORMS)[number]['value']
