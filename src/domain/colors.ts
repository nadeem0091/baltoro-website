/** Color families for /color/[family] pages, filters and the spectrum explorer. */
export const COLOR_FAMILIES = [
  { value: 'red', label: 'Red', hex: '#9B1B30' },
  { value: 'pink', label: 'Pink', hex: '#D9548A' },
  { value: 'orange', label: 'Orange', hex: '#D98A3D' },
  { value: 'yellow', label: 'Yellow', hex: '#E3A428' },
  { value: 'green', label: 'Green', hex: '#0F7A4F' },
  { value: 'yellow-green', label: 'Yellow-green', hex: '#9DBA3A' },
  { value: 'blue-green', label: 'Blue-green', hex: '#7FCFD6' },
  { value: 'blue', label: 'Blue', hex: '#1F4FA3' },
  { value: 'purple', label: 'Purple', hex: '#6E3FA3' },
  { value: 'brown', label: 'Brown', hex: '#8A5A3B' },
  { value: 'colorless', label: 'Colorless', hex: '#E9E6E0' },
  { value: 'black', label: 'Black', hex: '#2A2A30' },
  { value: 'multicolor', label: 'Multicolor', hex: '#C9637E' },
] as const

export type ColorFamily = (typeof COLOR_FAMILIES)[number]['value']

/** The nine hues of the spectrum strip, in spectrum order. */
export const SPECTRUM = COLOR_FAMILIES.slice(0, 9)

export const colorFamilyOptions = COLOR_FAMILIES.map((c) => ({ label: c.label, value: c.value }))

export function colorFamily(value: string | null | undefined) {
  return COLOR_FAMILIES.find((c) => c.value === value) ?? null
}
