import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionBeforeChangeHook, CollectionConfig, Field, FieldAccess, PayloadRequest, Where } from 'payload'
import { APIError } from 'payload'

import { isOwnerUser, isStaffUser, isTradeUser, ownerOnly, staffField, staffOnly } from '@/access'
import {
  canSeePrices,
  collectCites,
  CONFIDENCE,
  effectiveVisibility,
  GUIDE_STATUSES,
  PRICE_UNITS,
  priceRowProblems,
  QUALITY_TIERS,
  reviewDue,
  SIZE_BANDS,
  SIZE_LABEL,
  TIER_LABEL,
  TREATMENT_LABEL,
  TREATMENT_STATES,
  unknownCites,
  validSourceKey,
  type PriceVisibility,
} from '@/domain/guide'

/**
 * The Gem Guide (Update 02+03 F1): one deep guide per gem, linked to its node in the gem tree.
 * Everything is structured so the site can reuse it: locality rows feed the "Known localities"
 * map layer, type sections feed stone pages, price rows feed the price guide.
 * Plain text fields: a blank line starts a new paragraph, "## " a heading, "- " a bullet.
 * Every row cites its sources by key (the keys in the Sources tab).
 */

const STATUS_LABEL: Record<(typeof GUIDE_STATUSES)[number], string> = {
  draft: 'Draft (not on the site)',
  review: 'In review (not on the site)',
  published: 'Published',
}

const cite: Field = {
  name: 'cite',
  type: 'text',
  label: 'Sources',
  admin: { description: 'Keys from the Sources tab, separated by commas, e.g. gia-aquamarine, gemdat-beryl' },
}

const text = (name: string, label?: string, description?: string): Field => ({ name, type: 'text', label, admin: description ? { description } : undefined })
const prose = (name: string, label?: string, description?: string): Field => ({
  name,
  type: 'textarea',
  label,
  admin: { rows: 8, description },
})

/** Global price-guide visibility, read once per request. */
async function globalVisibility(req: PayloadRequest): Promise<string | null> {
  const ctx = req.context as { guideVisibility?: string | null }
  if (ctx.guideVisibility === undefined) {
    const s = await req.payload.findGlobal({ slug: 'marketplace-settings', depth: 0, overrideAccess: true, req }).catch(() => null)
    ctx.guideVisibility = (s as { guidePriceVisibility?: string | null } | null)?.guidePriceVisibility ?? null
  }
  return ctx.guideVisibility
}

/**
 * The price rows are readable only as the visibility allows: staff always, everyone when
 * Public, trade members when Trade only, nobody else. So the raw /api never leaks them either.
 */
const readPrices: FieldAccess = async ({ req, doc }) => {
  const staff = isStaffUser(req.user)
  if (staff) return true
  const visibility: PriceVisibility = effectiveVisibility((doc as { priceVisibility?: string } | undefined)?.priceVisibility, await globalVisibility(req))
  return canSeePrices(visibility, { staff, trade: isTradeUser(req.user) })
}

const prepareGuide: CollectionBeforeChangeHook = async ({ data, originalDoc, req, operation }) => {
  const next = { ...data }

  // Only the Owner publishes (spec F1: "I publish")
  const wasPublished = originalDoc?.status === 'published'
  if (next.status === 'published' && !wasPublished && !isOwnerUser(req.user) && req.user) {
    throw new APIError('Only the Owner can publish a guide. Set it to "In review" instead.', 403, undefined, true)
  }

  // The address follows the gem (keeps /gem-guide/aquamarine), unless set by hand
  const gemId = typeof next.gem === 'object' && next.gem ? next.gem.id : (next.gem ?? originalDoc?.gem)
  if (!next.slug && !originalDoc?.slug && gemId) {
    const gem = await req.payload.findByID({ collection: 'gem-types', id: gemId as number, depth: 0, overrideAccess: true, req }).catch(() => null)
    if (gem?.slug) next.slug = gem.slug
  }

  // Publishing stamps the review, and the review falls due again in 12 months
  if (next.status === 'published' && !wasPublished && !next.lastReviewed) {
    next.lastReviewed = new Date().toISOString()
    if (!next.reviewer && req.user && req.user.collection === 'users') next.reviewer = req.user.id
  }
  if (next.lastReviewed && (!next.reviewAgain || next.lastReviewed !== originalDoc?.lastReviewed)) {
    next.reviewAgain = reviewDue(next.lastReviewed as string)
  }

  // Every cited key must be in the source list; every price row must make sense
  const sources = (next.sources ?? originalDoc?.sources ?? []) as { key?: string }[]
  const keys = sources.map((s) => (s.key ?? '').trim().toLowerCase()).filter(Boolean)
  const badKeys = keys.filter((k) => !validSourceKey(k))
  if (badKeys.length) throw new APIError(`Source keys use small letters, numbers and dashes only: ${badKeys.join(', ')}`, 400, undefined, true)
  const dupes = keys.filter((k, i) => keys.indexOf(k) !== i)
  if (dupes.length) throw new APIError(`Each source key must be unique: ${[...new Set(dupes)].join(', ')}`, 400, undefined, true)
  const cited = collectCites(next)
  const missing = unknownCites(cited, keys)
  if (missing.length) throw new APIError(`These source keys are cited but not in the Sources tab: ${missing.join(', ')}`, 400, undefined, true)
  for (const [i, row] of ((next.prices ?? []) as { low?: number; high?: number; currency?: string }[]).entries()) {
    const problems = priceRowProblems(row)
    if (problems.length) throw new APIError(`Price row ${i + 1}: ${problems.join(' ')}`, 400, undefined, true)
  }
  if (operation === 'create' && !next.status) next.status = 'draft'
  return next
}

/** Marks places added by a guide's research import (they wait until the guide is published). */
export const RESEARCH_NOTE = 'Added with the Gem Guide research for'

/**
 * Publishing a guide approves the places its research added (and their country or region),
 * so they appear on the maps together with the guide that sources them.
 */
const approveResearchPlaces: CollectionAfterChangeHook = async ({ doc, previousDoc, req, context }) => {
  if (doc.status !== 'published' || previousDoc?.status === 'published') return doc
  const ids = ((doc.localities ?? []) as { origin?: unknown }[])
    .map((l) => (l.origin && typeof l.origin === 'object' ? (l.origin as { id: number }).id : (l.origin as number | undefined)))
    .filter((v): v is number => typeof v === 'number')
  const seen = new Set<number>()
  let queue = [...ids]
  for (let depth = 0; queue.length && depth < 6; depth++) {
    const next: number[] = []
    for (const id of queue) {
      if (seen.has(id)) continue
      seen.add(id)
      const o = await req.payload.findByID({ collection: 'origins', id, depth: 0, overrideAccess: true, req }).catch(() => null)
      if (!o) continue
      if (o.status === 'pending' && (o.suggestionNote ?? '').startsWith(RESEARCH_NOTE)) {
        await req.payload.update({ collection: 'origins', id, data: { status: 'approved' }, overrideAccess: true, req, context })
      }
      const parent = typeof o.parent === 'object' ? o.parent?.id : o.parent
      if (parent) next.push(parent)
    }
    queue = next
  }
  return doc
}

const refresh: CollectionAfterChangeHook = ({ doc, context }) => {
  if (!context.disableRevalidate) {
    try {
      revalidateTag('gem-guides', 'max')
    } catch {
      // Outside a Next.js request (scripts): nothing cached to refresh
    }
  }
  return doc
}

const select = (name: string, options: readonly string[], labels: Record<string, string>, extra: Partial<Field> = {}): Field =>
  ({ name, type: 'select', options: options.map((v) => ({ value: v, label: labels[v] ?? v })), ...extra }) as Field

export const GemGuides: CollectionConfig = {
  slug: 'gem-guides',
  labels: { singular: 'Gem Guide', plural: 'Gem Guides' },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'gem', 'status', 'lastReviewed', 'reviewAgain'],
    listSearchableFields: ['title', 'slug'],
    description:
      'Deep guides for each gem (Update 02+03 F). Only Published guides show on the site, and only the Owner can publish. Every row cites its sources by key from the Sources tab.',
  },
  access: {
    // Published guides are public; drafts and guides in review only for staff
    read: ({ req: { user } }) => (isStaffUser(user) ? true : ({ status: { equals: 'published' } } as Where)),
    create: staffOnly,
    update: staffOnly,
    delete: ownerOnly,
  },
  defaultSort: 'title',
  hooks: { beforeChange: [prepareGuide], afterChange: [approveResearchPlaces, refresh], afterDelete: [refresh as never] },
  fields: [
    // ── Sidebar ──
    { name: 'preview', type: 'ui', admin: { position: 'sidebar', components: { Field: '@/components/admin/GuidePreviewLink#GuidePreviewLink' } } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      index: true,
      options: GUIDE_STATUSES.map((v) => ({ value: v, label: STATUS_LABEL[v] })),
      admin: { position: 'sidebar', description: 'Only the Owner can set Published.' },
    },
    {
      name: 'gem',
      type: 'relationship',
      relationTo: 'gem-types',
      required: true,
      unique: true,
      label: 'Gem in the tree',
      admin: { position: 'sidebar', description: 'One main guide per gem. Its types get sections below.' },
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'The address /gem-guide/… Filled from the gem when empty.' },
    },
    {
      name: 'priceVisibility',
      type: 'select',
      label: 'Price guide',
      options: [
        { value: 'public', label: 'Public' },
        { value: 'trade', label: 'Trade members only' },
        { value: 'hidden', label: 'Hidden' },
      ],
      admin: { position: 'sidebar', description: 'Empty = the setting in Marketplace Settings → Gem Guide (Hidden to start).' },
    },
    { name: 'lastReviewed', type: 'date', admin: { position: 'sidebar', description: 'Shown as "Last reviewed [month year]" once published. Set when you publish.' } },
    { name: 'reviewAgain', type: 'date', label: 'Review again by', admin: { position: 'sidebar', description: '12 months after the last review, unless you change it.' } },
    { name: 'reviewer', type: 'relationship', relationTo: 'users', access: { read: staffField }, admin: { position: 'sidebar' } },

    // ── Main ──
    { name: 'title', type: 'text', required: true, admin: { description: 'The gem name as the page title, e.g. Aquamarine.' } },
    { name: 'summary', type: 'textarea', admin: { rows: 3, description: 'Two or three sentences under the title, and for search results.' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'At a glance',
          fields: [
            {
              name: 'glance',
              type: 'group',
              label: false,
              fields: [
                text('family', 'Family', 'Mineral species or group, e.g. Beryl'),
                text('colorRange', 'Color range', 'e.g. Pale sky blue to deep blue, often slightly greenish'),
                text('hardness', 'Mohs hardness', 'e.g. 7.5–8'),
                text('birthstone', 'Birthstone'),
                text('anniversary', 'Anniversary gem'),
                text('mainOrigins', 'Main origins'),
                text('priceOverview', 'Price range, in a few words', 'e.g. Most pale stones are affordable; deep blue clean stones over 5 ct are costly.'),
                { name: 'durability', type: 'textarea', label: 'Daily wear', admin: { rows: 2 } },
                {
                  name: 'pakistan',
                  type: 'select',
                  label: 'Found in Pakistan',
                  defaultValue: 'unconfirmed',
                  options: [
                    { value: 'yes', label: 'Yes (with a source)' },
                    { value: 'no', label: 'Not known from Pakistan' },
                    { value: 'unconfirmed', label: 'Not confirmed' },
                  ],
                },
                text('pakistanNote', 'Pakistan, in a few words', 'e.g. Pegmatites of the Shigar and Braldu valleys, Gilgit-Baltistan'),
                cite,
              ],
            },
          ],
        },
        {
          label: 'About',
          fields: [
            prose('about', 'About the gem', 'What it is, what gives it color, how it forms, history.'),
            prose('colorNotes', 'Color', 'What drives color and value, and the trade names used.'),
            { ...cite, name: 'aboutCite' } as Field,
          ],
        },
        {
          label: 'Properties',
          fields: [
            {
              name: 'properties',
              type: 'group',
              label: false,
              admin: { description: 'Shown in the mono lab-report table. Leave a line empty when sources are thin, or write "not well documented".' },
              fields: [
                text('formula', 'Chemical formula'),
                text('crystalSystem', 'Crystal system'),
                text('hardness', 'Hardness (Mohs)'),
                text('toughness', 'Toughness'),
                text('refractiveIndex', 'Refractive index'),
                text('birefringence', 'Birefringence'),
                text('specificGravity', 'Specific gravity'),
                text('luster', 'Luster'),
                text('cleavage', 'Cleavage'),
                text('fracture', 'Fracture'),
                text('pleochroism', 'Pleochroism'),
                text('fluorescence', 'Fluorescence'),
                text('phenomena', 'Phenomena'),
                cite,
              ],
            },
          ],
        },
        {
          label: 'Types',
          fields: [
            {
              name: 'types',
              type: 'array',
              labels: { singular: 'Type', plural: 'Types' },
              admin: { initCollapsed: true, description: 'A section per type (150–400 words each). Link the type in the gem tree so it links to its collection page.' },
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'gemType', type: 'relationship', relationTo: 'gem-types', label: 'Type in the gem tree' },
                {
                  name: 'color',
                  type: 'text',
                  label: 'Swatch color',
                  admin: { description: 'Optional hex like #2F6FA8, when the type is not in the gem tree.' },
                  validate: (v: unknown) => (!v || (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)) ? true : 'Use a 6-digit hex color like #2F6FA8.'),
                },
                prose('description', 'Description'),
                text('colors', 'Colors'),
                { name: 'tellApart', type: 'textarea', label: 'How to tell it apart', admin: { rows: 3 } },
                text('rarity', 'Rarity'),
                cite,
              ],
            },
          ],
        },
        {
          label: 'Where it’s found',
          fields: [
            prose('localitiesIntro', 'Introduction'),
            {
              name: 'localities',
              type: 'array',
              labels: { singular: 'Locality', plural: 'Localities' },
              admin: {
                initCollapsed: true,
                description: 'One row per country, region or mining area. Link the place in Origins so it shows on the map ("All known places").',
              },
              fields: [
                { name: 'origin', type: 'relationship', relationTo: 'origins', label: 'Place in Origins' },
                {
                  type: 'row',
                  fields: [
                    { name: 'country', type: 'text', required: true, admin: { width: '33%' } },
                    { name: 'region', type: 'text', admin: { width: '33%' } },
                    { name: 'locality', type: 'text', admin: { width: '34%' } },
                  ],
                },
                { name: 'produces', type: 'textarea', label: 'What it produces', admin: { rows: 2, description: 'Colors, sizes, quality' } },
                {
                  name: 'activity',
                  type: 'select',
                  defaultValue: 'unknown',
                  options: [
                    { value: 'active', label: 'Active' },
                    { value: 'sporadic', label: 'Sporadic' },
                    { value: 'historic', label: 'Historic' },
                    { value: 'unknown', label: 'Not well documented' },
                  ],
                },
                text('reputation', 'Market reputation'),
                cite,
              ],
            },
          ],
        },
        {
          label: 'Price guide',
          fields: [
            prose('priceFactors', 'What sets the price', 'Explained before the table.'),
            {
              name: 'prices',
              type: 'array',
              labels: { singular: 'Price row', plural: 'Price rows' },
              access: { read: readPrices },
              admin: {
                initCollapsed: true,
                description:
                  'Indicative ranges only, each from at least 2 independent sources with a confidence level. Amounts are in cents (12000 = $120).',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'type', type: 'text', label: 'Type', admin: { width: '50%', description: 'e.g. Aquamarine, Santa Maria' } },
                    { name: 'origin', type: 'text', label: 'Origin', admin: { width: '50%', description: 'e.g. Any, Brazil, Pakistan' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { ...select('tier', QUALITY_TIERS, TIER_LABEL), required: true, admin: { width: '33%' } } as Field,
                    { ...select('sizeBand', SIZE_BANDS, SIZE_LABEL), required: true, defaultValue: 'any', label: 'Size', admin: { width: '33%' } } as Field,
                    { ...select('treatment', TREATMENT_STATES, TREATMENT_LABEL), defaultValue: 'either', admin: { width: '34%' } } as Field,
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'low', type: 'number', required: true, min: 0, admin: { width: '25%', step: 1, description: 'Cents' } },
                    { name: 'high', type: 'number', required: true, min: 0, admin: { width: '25%', step: 1, description: 'Cents' } },
                    { name: 'currency', type: 'text', required: true, defaultValue: 'USD', admin: { width: '20%' } },
                    { ...select('unit', PRICE_UNITS, { carat: 'Per carat', gram: 'Per gram (rough)', kg: 'Per kg (rough)' }), required: true, defaultValue: 'carat', admin: { width: '30%' } } as Field,
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { ...select('market', ['retail', 'wholesale'], { retail: 'Retail', wholesale: 'Wholesale' }), required: true, defaultValue: 'retail', admin: { width: '33%' } } as Field,
                    { name: 'asOf', type: 'date', required: true, label: 'As of', admin: { width: '33%', date: { pickerAppearance: 'monthOnly', displayFormat: 'MMMM yyyy' } } },
                    { ...select('confidence', CONFIDENCE, { high: 'High', medium: 'Medium', low: 'Low' }), required: true, defaultValue: 'low', admin: { width: '34%' } } as Field,
                  ],
                },
                text('note', 'Note', 'e.g. Few public sales above 20 ct'),
                cite,
              ],
            },
          ],
        },
        {
          label: 'Treatments & imitations',
          fields: [
            prose('treatmentsIntro', 'Introduction'),
            {
              name: 'treatments',
              type: 'array',
              labels: { singular: 'Treatment', plural: 'Treatments' },
              admin: { initCollapsed: true },
              fields: [
                { name: 'treatment', type: 'text', required: true },
                {
                  name: 'prevalence',
                  type: 'select',
                  label: 'How common',
                  defaultValue: 'unknown',
                  options: [
                    { value: 'common', label: 'Common' },
                    { value: 'occasional', label: 'Occasional' },
                    { value: 'rare', label: 'Rare' },
                    { value: 'unknown', label: 'Not well documented' },
                  ],
                },
                text('stability', 'Stability'),
                text('detection', 'Detectable? By whom'),
                text('valueEffect', 'Effect on value'),
                text('care', 'Care impact'),
                cite,
              ],
            },
            {
              name: 'imitations',
              type: 'array',
              label: 'Synthetics, simulants and look-alikes',
              labels: { singular: 'Imitation or look-alike', plural: 'Synthetics, simulants and look-alikes' },
              admin: { initCollapsed: true },
              fields: [
                { name: 'name', type: 'text', required: true },
                {
                  name: 'kind',
                  type: 'select',
                  required: true,
                  defaultValue: 'lookalike',
                  options: [
                    { value: 'synthetic', label: 'Synthetic (lab-grown)' },
                    { value: 'simulant', label: 'Simulant (imitation)' },
                    { value: 'lookalike', label: 'Natural look-alike' },
                  ],
                },
                { name: 'howToTell', type: 'textarea', label: 'How to tell', admin: { rows: 3 } },
                cite,
              ],
            },
          ],
        },
        {
          label: 'Quality & care',
          fields: [
            prose('quality', 'Quality factors and buying tips'),
            { ...cite, name: 'qualityCite' } as Field,
            prose('care', 'Care and cleaning'),
            { ...cite, name: 'careCite' } as Field,
          ],
        },
        {
          label: 'Folklore & FAQ',
          fields: [
            prose('folklore', 'Folklore and history', 'Shown under a "Folklore" label. Legends are told as legends, never as fact.'),
            { ...cite, name: 'folkloreCite' } as Field,
            {
              name: 'faq',
              type: 'array',
              label: 'Questions',
              labels: { singular: 'Question', plural: 'Questions' },
              admin: { initCollapsed: true, description: 'Shown with FAQ markup for search engines.' },
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'textarea', required: true, admin: { rows: 3 } },
                cite,
              ],
            },
          ],
        },
        {
          label: 'Sources',
          fields: [
            {
              name: 'sources',
              type: 'array',
              labels: { singular: 'Source', plural: 'Sources' },
              admin: { initCollapsed: true, description: 'Every fact on the page comes from here. Key = the short name rows cite.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'key', type: 'text', required: true, admin: { width: '30%', description: 'e.g. gia-aquamarine' } },
                    { name: 'title', type: 'text', required: true, admin: { width: '70%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'publisher', type: 'text', admin: { width: '40%' } },
                    { name: 'accessed', type: 'date', label: 'Date accessed', admin: { width: '30%' } },
                    { name: 'published', type: 'text', label: 'Published / updated', admin: { width: '30%', description: 'As the source states it' } },
                  ],
                },
                { name: 'url', type: 'text', admin: { description: 'https://…' } },
              ],
            },
            {
              name: 'researchNotes',
              type: 'text',
              access: { read: staffField },
              admin: { description: 'Where the research notes are kept, e.g. docs/research/gems/aquamarine.md (staff only).' },
            },
          ],
        },
      ],
    },
  ],
  timestamps: true,
}
