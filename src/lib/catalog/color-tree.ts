import 'server-only'

import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

export type ColorFamilyView = {
  id: number
  name: string
  slug: string
  hex: string
  hex2: string | null
  description: string | null
  spectrum: boolean
  order: number
}

export type ColorShadeView = {
  id: number
  name: string
  slug: string
  family: string
  hex: string
  hex2: string | null
  synonyms: string[]
  description: string | null
  labOnly: boolean
  labDefinition: string | null
  /** Gems that commonly show it, as tree node ids (the listing form suggests from these) */
  gemIds: number[]
  order: number
}

export type ColorTree = { families: ColorFamilyView[]; shades: ColorShadeView[] }

const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number))

/** Families and shades from the admin, cached until one changes. Only public fields. */
export const getColorTree = unstable_cache(
  async (): Promise<ColorTree> => {
    const payload = await getPayload({ config: configPromise })
    const [families, shades] = await Promise.all([
      payload.find({ collection: 'color-families', overrideAccess: false, depth: 0, limit: 200, pagination: false, sort: 'order' }),
      payload.find({ collection: 'color-shades', overrideAccess: false, depth: 0, limit: 1000, pagination: false, sort: 'order' }),
    ])
    const slugById = new Map(families.docs.map((f) => [f.id, f.slug as string]))
    return {
      families: families.docs.map((f) => ({
        id: f.id,
        name: f.name,
        slug: f.slug as string,
        hex: f.hex,
        hex2: f.hex2 ?? null,
        description: f.description ?? null,
        spectrum: Boolean(f.spectrum),
        order: f.order ?? 100,
      })),
      shades: shades.docs.map((s) => ({
        id: s.id,
        name: s.name,
        slug: s.slug as string,
        family: slugById.get(idOf(s.family)) ?? '',
        hex: s.hex,
        hex2: s.hex2 ?? null,
        synonyms: s.synonyms ?? [],
        description: s.description ?? null,
        labOnly: Boolean(s.labOnly),
        labDefinition: s.labDefinition ?? null,
        gemIds: (s.gems ?? []).map(idOf),
        order: s.order ?? 100,
      })),
    }
  },
  ['color-tree'],
  { tags: ['color-families', 'color-shades'], revalidate: 3600 },
)

/** Live and reserved stones per family and shade slug. */
export const getColorCounts = unstable_cache(
  async (): Promise<{ families: Record<string, number>; shades: Record<string, number> }> => {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'stones',
      overrideAccess: false,
      depth: 1,
      limit: 20000,
      pagination: false,
      where: { status: { in: ['live', 'reserved'] } },
      select: { family: true, shade: true },
      populate: { 'color-families': { slug: true }, 'color-shades': { slug: true } },
    })
    const families: Record<string, number> = {}
    const shades: Record<string, number> = {}
    for (const s of res.docs) {
      const f = typeof s.family === 'object' ? s.family?.slug : null
      const sh = typeof s.shade === 'object' ? s.shade?.slug : null
      if (f) families[f] = (families[f] ?? 0) + 1
      if (sh) shades[sh] = (shades[sh] ?? 0) + 1
    }
    return { families, shades }
  },
  ['color-counts'],
  { tags: ['stones'], revalidate: 300 },
)

/** CSS background for a swatch: a flat color, or a subtle gradient when a second is set. */
export const swatchCss = (hex: string, hex2?: string | null) => (hex2 ? `linear-gradient(135deg, ${hex}, ${hex2})` : hex)
