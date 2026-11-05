import { getColorCounts, getColorTree } from '@/lib/catalog/color-tree'

/**
 * Color shades for the shop menu, fetched the first time someone opens it, so every page
 * does not carry 100+ shade names (Update 02+03 C, and the speed targets in Part A).
 * Lab-only terms are left out of the menu: they apply only when a lab report states them.
 */
export const revalidate = 3600

export type MenuShade = { name: string; slug: string; hex: string; hex2: string | null; count: number }

export async function GET() {
  const [{ shades }, counts] = await Promise.all([getColorTree(), getColorCounts()])
  const byFamily: Record<string, MenuShade[]> = {}
  for (const s of shades) {
    if (s.labOnly && !counts.shades[s.slug]) continue
    ;(byFamily[s.family] ??= []).push({ name: s.name, slug: s.slug, hex: s.hex, hex2: s.hex2, count: counts.shades[s.slug] ?? 0 })
  }
  return Response.json(byFamily)
}
