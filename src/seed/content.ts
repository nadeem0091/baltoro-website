import type { Payload } from 'payload'

import { GUIDE_SOURCES, GUIDES } from './guides'
import { POLICIES } from './policies'

/**
 * Adds the Gem Guide and policy drafts (spec 6). Safe to run again: it only
 * fills what is missing and never overwrites anything the Owner has edited.
 * Guides go into the Gem Guides collection as Drafts (Update 02+03 F).
 */
export async function seedContent(payload: Payload) {
  let guides = 0
  let policies = 0
  const context = { disableRevalidate: true }
  const gems = await payload.find({ collection: 'gem-types', depth: 0, limit: 500, overrideAccess: true, pagination: false })
  const existing = new Set(
    (await payload.find({ collection: 'gem-guides', depth: 0, limit: 5000, overrideAccess: true, pagination: false, select: { gem: true } })).docs.map((d) =>
      typeof d.gem === 'object' ? d.gem?.id : d.gem,
    ),
  )
  for (const g of gems.docs) {
    const draft = GUIDES[g.name]
    if (!draft || existing.has(g.id)) continue
    await payload.create({
      collection: 'gem-guides',
      overrideAccess: true,
      context,
      data: {
        title: g.name,
        gem: g.id,
        status: 'draft',
        summary: g.summary ?? undefined,
        glance: { family: draft.species, hardness: g.mohs ?? undefined, birthstone: g.birthstone ?? undefined },
        about: draft.overview,
        colorNotes: draft.colors,
        localitiesIntro: draft.origins,
        treatmentsIntro: draft.treatments,
        care: draft.care,
        quality: draft.buying,
        researchNotes: GUIDE_SOURCES,
      },
    })
    guides++
  }
  for (const p of POLICIES) {
    const exists = await payload.count({ collection: 'policies', where: { slug: { equals: p.slug } }, overrideAccess: true })
    if (exists.totalDocs) continue
    await payload.create({ collection: 'policies', overrideAccess: true, context, data: { ...p, review: 'draft' } })
    policies++
  }
  return { guides, policies }
}
