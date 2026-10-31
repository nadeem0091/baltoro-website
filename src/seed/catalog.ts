import type { Payload } from 'payload'

/**
 * Reference data the real site needs (not samples): gem types, localities,
 * treatments, shapes, labs and BALTORO's own seller profile.
 * Facts are kept conservative; owner-specific details are left empty.
 */

export const GEM_TYPES: { name: string; colorFamily: string; color: string; mohs: string; birthstone?: string; urduName?: string }[] = [
  { name: 'Aquamarine', colorFamily: 'blue-green', color: '#7FCFD6', mohs: '7.5–8', birthstone: 'March' },
  { name: 'Tourmaline', colorFamily: 'pink', color: '#D9548A', mohs: '7–7.5', birthstone: 'October' },
  { name: 'Topaz', colorFamily: 'orange', color: '#D98A3D', mohs: '8', birthstone: 'November' },
  { name: 'Morganite', colorFamily: 'pink', color: '#E2A49A', mohs: '7.5–8' },
  { name: 'Apatite', colorFamily: 'blue-green', color: '#3FB2B0', mohs: '5' },
  { name: 'Ruby', colorFamily: 'red', color: '#9B1B30', mohs: '9', birthstone: 'July', urduName: 'یاقوت' },
  { name: 'Spinel', colorFamily: 'red', color: '#C2335A', mohs: '8', birthstone: 'August' },
  { name: 'Sapphire', colorFamily: 'blue', color: '#1F4FA3', mohs: '9', birthstone: 'September' },
  { name: 'Emerald', colorFamily: 'green', color: '#0F7A4F', mohs: '7.5–8', birthstone: 'May' },
  { name: 'Garnet', colorFamily: 'red', color: '#7A1E2B', mohs: '6.5–7.5', birthstone: 'January' },
  { name: 'Peridot', colorFamily: 'yellow-green', color: '#9DBA3A', mohs: '6.5–7', birthstone: 'August' },
  { name: 'Amethyst', colorFamily: 'purple', color: '#6E3FA3', mohs: '7', birthstone: 'February' },
  { name: 'Citrine', colorFamily: 'yellow', color: '#E3A428', mohs: '7', birthstone: 'November' },
  { name: 'Quartz', colorFamily: 'colorless', color: '#CFC8BD', mohs: '7' },
]

// Localities named in the brief (spec 2). Map positions are for the stylized map only.
export const ORIGINS = [
  { name: 'Hunza', x: 30, y: 24 },
  { name: 'Nagar', x: 35, y: 31 },
  { name: 'Haramosh', x: 42, y: 47 },
  { name: 'Shigar Valley', x: 60, y: 50 },
  { name: 'Braldu', x: 67, y: 42 },
  { name: 'Skardu', x: 57, y: 62 },
]

export const TREATMENTS = [
  { name: 'None', isNone: true, explanation: 'No treatment of any kind. The stone is as it came from the ground, cut and polished.' },
  { name: 'Heated', explanation: 'Heated to improve color or clarity. Common, stable and permanent for most gems.' },
  { name: 'Oiled', explanation: 'Colorless oil in surface-reaching fissures makes them less visible. Common in emerald; avoid ultrasonic cleaning.' },
  { name: 'Resin or polymer filled', explanation: 'Fissures filled with a resin or polymer. Needs gentle care: avoid heat and solvents.' },
  { name: 'Glass filled', explanation: 'Fractures filled with lead or other glass. Significantly affects value and durability.' },
  { name: 'Diffused', explanation: 'Color added by diffusing elements into the stone at high heat.' },
  { name: 'Irradiated', explanation: 'Color changed by irradiation, often followed by heating.' },
  { name: 'Dyed', explanation: 'Color added with dye.' },
  { name: 'Coated', explanation: 'A surface coating that changes color or appearance.' },
  { name: 'Other', explanation: 'Another treatment, described in the notes.' },
]

export const SHAPES: { name: string; artShape: string }[] = [
  { name: 'Round', artShape: 'round' },
  { name: 'Oval', artShape: 'oval' },
  { name: 'Cushion', artShape: 'cushion' },
  { name: 'Emerald', artShape: 'emerald' },
  { name: 'Pear', artShape: 'pear' },
  { name: 'Marquise', artShape: 'marquise' },
  { name: 'Heart', artShape: 'heart' },
  { name: 'Trillion', artShape: 'trillion' },
  { name: 'Square', artShape: 'square' },
  { name: 'Baguette', artShape: 'baguette' },
  { name: 'Asscher', artShape: 'asscher' },
  { name: 'Radiant', artShape: 'radiant' },
  { name: 'Fancy', artShape: 'fancy' },
  { name: 'Freeform', artShape: 'freeform' },
]

export const LABS = [
  { name: 'GIA', website: 'https://www.gia.edu', verifyUrlTemplate: 'https://www.gia.edu/report-check?reportno={report}' },
  { name: 'SSEF', website: 'https://www.ssef.ch' },
  { name: 'Gübelin', website: 'https://www.gubelingemlab.com' },
  { name: 'GRS', website: 'https://www.gemresearch.ch' },
  { name: 'AGL', website: 'https://www.aglgemlab.com' },
  { name: 'Lotus', website: 'https://www.lotusgemology.com' },
  { name: 'IGI', website: 'https://www.igi.org' },
  { name: 'Local lab' },
  { name: 'Other' },
]

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

type Slug = 'gem-types' | 'origins' | 'treatments' | 'shapes' | 'labs'

async function upsert(payload: Payload, collection: Slug, data: Record<string, unknown> & { name: string }) {
  const slug = slugify(data.name)
  const existing = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  const found = existing.docs[0] as { id: number; colorFamily?: string | null } | undefined
  if (found) {
    if (collection === 'gem-types' && !found.colorFamily && data.colorFamily) {
      await payload.update({ collection, id: found.id, data: { colorFamily: data.colorFamily } as never, context: { disableRevalidate: true } })
    }
    return found.id
  }
  const doc = await payload.create({
    collection,
    data: { ...data, slug } as never,
    context: { disableRevalidate: true },
  })
  return doc.id
}

export async function seedCatalog(payload: Payload) {
  const ids = {
    gem: {} as Record<string, number>,
    origin: {} as Record<string, number>,
    treatment: {} as Record<string, number>,
    shape: {} as Record<string, number>,
    lab: {} as Record<string, number>,
  }
  for (const [i, g] of GEM_TYPES.entries())
    ids.gem[g.name] = (await upsert(payload, 'gem-types', { ...g, order: (i + 1) * 10 })) as number
  for (const [i, o] of ORIGINS.entries())
    ids.origin[o.name] = (await upsert(payload, 'origins', {
      name: o.name,
      country: 'Pakistan',
      region: 'Gilgit-Baltistan',
      mapPosition: { x: o.x, y: o.y },
      order: (i + 1) * 10,
    })) as number
  for (const [i, t] of TREATMENTS.entries())
    ids.treatment[t.name] = (await upsert(payload, 'treatments', { ...t, order: (i + 1) * 10 })) as number
  for (const [i, s] of SHAPES.entries())
    ids.shape[s.name] = (await upsert(payload, 'shapes', { ...s, order: (i + 1) * 10 })) as number
  for (const [i, l] of LABS.entries())
    ids.lab[l.name] = (await upsert(payload, 'labs', { ...l, order: (i + 1) * 10 })) as number

  // Two starting trade tiers (spec 10 example). No discounts are set: the Owner decides those.
  for (const [i, name] of ['Trade', 'Trade Plus'].entries()) {
    const slug = name.toLowerCase().replace(/\s+/g, '-')
    const found = await payload.find({ collection: 'trade-tiers', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })
    if (!found.docs[0])
      await payload.create({ collection: 'trade-tiers', overrideAccess: true, data: { name, slug, rank: i + 1 }, context: { disableRevalidate: true } })
  }

  // BALTORO itself: the house seller. Location and story are for the owner to add.
  const house = await payload.find({ collection: 'seller-profiles', where: { isHouse: { equals: true } }, limit: 1 })
  const houseId =
    house.docs[0]?.id ??
    (
      await payload.create({
        collection: 'seller-profiles',
        data: {
          shopName: 'BALTORO',
          slug: 'baltoro',
          isHouse: true,
          status: 'active',
          level: 'trusted',
          verified: true,
          location: { country: 'Pakistan' },
        },
      })
    ).id

  return { ...ids, houseId: houseId as number }
}
