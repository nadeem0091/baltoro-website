import type { Payload } from 'payload'

import { GUIDE_SOURCES, GUIDES } from './guides'
import { POLICIES } from './policies'

/**
 * Adds the Gem Guide and policy drafts (spec 6). Safe to run again: it only
 * fills what is missing and never overwrites anything the Owner has edited.
 */
export async function seedContent(payload: Payload) {
  let guides = 0
  let policies = 0
  const gems = await payload.find({ collection: 'gem-types', depth: 0, limit: 200, overrideAccess: true, pagination: false })
  for (const g of gems.docs) {
    const draft = GUIDES[g.name]
    if (!draft || (g.guide?.status && g.guide.status !== 'none') || g.guide?.overview) continue
    await payload.update({
      collection: 'gem-types',
      id: g.id,
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: { guide: { status: 'draft', ...draft, sources: GUIDE_SOURCES } },
    })
    guides++
  }
  for (const p of POLICIES) {
    const exists = await payload.count({ collection: 'policies', where: { slug: { equals: p.slug } }, overrideAccess: true })
    if (exists.totalDocs) continue
    await payload.create({ collection: 'policies', overrideAccess: true, context: { disableRevalidate: true }, data: { ...p, review: 'draft' } })
    policies++
  }
  return { guides, policies }
}
