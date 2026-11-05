/**
 * How a stone's color is described (Update 02+03 Part C). Families and shades live in the
 * admin (color-families, color-shades); these fixed scales follow how labs describe color
 * (docs/research/colors.md): hue, tone from light to dark, saturation from soft to vivid.
 */

export const TONES = [
  { value: 'light', label: 'Light' },
  { value: 'medium', label: 'Medium' },
  { value: 'dark', label: 'Dark' },
] as const

export const SATURATIONS = [
  { value: 'soft', label: 'Soft' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'vivid', label: 'Vivid' },
] as const

export const DISTRIBUTIONS = [
  { value: 'even', label: 'Even' },
  { value: 'zoned', label: 'Zoned' },
  { value: 'bi-color', label: 'Bi-color' },
  { value: 'parti', label: 'Parti-colored' },
] as const

export const SECONDARY_HUES = ['reddish', 'pinkish', 'orangy', 'yellowish', 'greenish', 'bluish', 'violetish', 'purplish', 'brownish', 'grayish'].map((v) => ({
  value: v,
  label: v[0].toUpperCase() + v.slice(1),
}))

export const PHENOMENA = [
  { value: 'star', label: 'Star (asterism)' },
  { value: 'cats-eye', label: "Cat's eye (chatoyancy)" },
  { value: 'play-of-color', label: 'Play-of-color' },
  { value: 'adularescence', label: 'Adularescence' },
  { value: 'aventurescence', label: 'Aventurescence' },
  { value: 'labradorescence', label: 'Labradorescence' },
  { value: 'schiller', label: 'Schiller' },
  { value: 'iridescence', label: 'Iridescence' },
  { value: 'opalescence', label: 'Opalescence' },
] as const

/** Addresses and saved searches from before Part C, and other words people use for a family. */
const FAMILY_SYNONYMS: Record<string, string> = {
  'yellow-green': 'green',
  teal: 'blue-green',
  violet: 'purple',
  white: 'colorless',
  gray: 'grey',
}
export const canonicalFamilySlug = (slug: string) => FAMILY_SYNONYMS[slug] ?? slug

/**
 * The old fixed list, kept only so the old stone column stays readable until its values are
 * confirmed moved (Update 02+03 plan, section 7). New code uses the color-families collection.
 */
const LEGACY_FAMILIES = ['red', 'pink', 'orange', 'yellow', 'green', 'yellow-green', 'blue-green', 'blue', 'purple', 'brown', 'colorless', 'black', 'multicolor']
export const legacyColorOptions = LEGACY_FAMILIES.map((v) => ({ label: v, value: v }))
