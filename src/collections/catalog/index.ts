import type { CollectionConfig, Field } from 'payload'
import { slugField } from 'payload'

import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
} from 'payload'
import { revalidateTag } from 'next/cache'

import { anyone, approvedOrStaff, staffOnly } from '@/access'
import { legacyColorOptions } from '@/domain/colors'
import { GEM_ART_SHAPES } from '@/components/stone/gem-art-options'

/**
 * Small "choice list" collections, so the owner can add a new gem type,
 * treatment, shape, lab or locality without code (spec 7.1).
 */
function choiceList(
  slug: string,
  labels: { singular: string; plural: string },
  fields: Field[],
  description?: string,
): CollectionConfig {
  return {
    slug,
    labels,
    admin: {
      group: 'Catalog setup',
      useAsTitle: 'name',
      defaultColumns: ['name', 'order'],
      description,
    },
    access: { read: anyone, create: staffOnly, update: staffOnly, delete: staffOnly },
    defaultSort: 'order',
    hooks: { afterChange: [revalidateList(slug)], afterDelete: [revalidateList(slug)] },
    fields: [
      { name: 'name', type: 'text', required: true, localized: false },
      slugField({ fieldToUse: 'name' }),
      ...fields,
      {
        name: 'order',
        type: 'number',
        defaultValue: 100,
        admin: { position: 'sidebar', description: 'Lower numbers show first.' },
      },
    ],
  }
}

function revalidateList(slug: string): CollectionAfterChangeHook & CollectionAfterDeleteHook {
  return ({ doc, context }) => {
    if (!context.disableRevalidate) {
      try {
        revalidateTag(slug, 'max')
        revalidateTag('stones', 'max')
      } catch {
        // Outside a Next.js request (scripts): nothing cached to refresh
      }
    }
    return doc
  }
}

const hex: Field = {
  name: 'color',
  type: 'text',
  required: true,
  defaultValue: '#9FD8DF',
  admin: { description: 'Hex color used for swatches and placeholder art, e.g. #7FCFD6.' },
  validate: (v: unknown) =>
    typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? true : 'Use a 6-digit hex color like #7FCFD6.',
}

const gemTypesBase = choiceList(
  'gem-types',
  { singular: 'Gem or type', plural: 'Gems & types' },
  [
    // Admin tools (B4): stones per node in the list, and merging a duplicate
    {
      name: 'stoneCount',
      type: 'ui',
      label: 'Stones on sale',
      admin: {
        components: {
          Field: '@/components/admin/GemTreeTools#GemMergeField',
          Cell: '@/components/admin/GemTreeTools#GemStoneCountCell',
        },
      },
    },
    // ── Place in the tree (Update 02+03 B1): Family → Gem → Type (→ Sub-type) ──
    // "parent" and "breadcrumbs" are added by the nested-docs plugin (src/plugins).
    {
      name: 'level',
      type: 'select',
      required: true,
      defaultValue: 'gem',
      options: [
        { label: 'Family (mineral species or group)', value: 'family' },
        { label: 'Gem (trade name)', value: 'gem' },
        { label: 'Type (variety)', value: 'type' },
        { label: 'Sub-type', value: 'subtype' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'menuGem',
      type: 'checkbox',
      defaultValue: false,
      label: 'A gem of its own in the shop menu',
      admin: {
        position: 'sidebar',
        description: 'Buyers shop by these names (e.g. Amethyst, though it sits under Quartz). Its types open in a flyout.',
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'approved',
      options: [
        { label: 'Approved', value: 'approved' },
        { label: 'Suggested by a seller (waiting for you)', value: 'pending' },
      ],
      admin: { position: 'sidebar', description: 'Suggested types are hidden from the site until you approve them.' },
    },
    {
      name: 'suggestedBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', readOnly: true, condition: (d) => Boolean(d?.suggestedBy) },
    },
    {
      // The gem a stone's address uses: this node if it is a menu gem, else the nearest menu
      // gem above it, else itself. So a Rubellite stone stays at /gems/tourmaline/… (B5).
      name: 'urlGem',
      type: 'text',
      index: true,
      admin: { hidden: true, readOnly: true },
    },
    {
      name: 'aliases',
      type: 'text',
      hasMany: true,
      admin: { description: 'Other names buyers search for: trade names and spellings (e.g. rubellite, sphene, bixbite).' },
    },
    {
      name: 'species',
      type: 'text',
      label: 'Mineral species or group',
      admin: { description: 'The IMA-approved name, as on Mindat (e.g. Beryl, Elbaite, Grossular).' },
    },
    {
      name: 'foundInPakistan',
      type: 'checkbox',
      defaultValue: false,
      label: 'Found in Pakistan',
      admin: { description: 'Tick only with a source (see Sources).' },
    },
    {
      name: 'sources',
      type: 'text',
      hasMany: true,
      admin: { description: 'Links that back up the facts above (Mindat, GIA, journals).' },
    },
    { name: 'suggestionNote', type: 'textarea', admin: { condition: (d) => d?.status === 'pending' } },
    { name: 'urduName', type: 'text', admin: { description: 'Optional, e.g. یاقوت' } },
    hex,
    {
      name: 'colors',
      type: 'relationship',
      relationTo: 'color-families',
      hasMany: true,
      label: 'Colors it occurs in',
      admin: { description: 'The listing form suggests these, and the Gem Guide shows them as its color range.' },
    },
    // Old single color: hidden, kept until its values are confirmed moved (Part C)
    { name: 'colorFamily', type: 'select', options: legacyColorOptions, admin: { hidden: true } },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'mohs', type: 'text', admin: { description: 'Mohs hardness, e.g. 7.5–8' } },
    { name: 'birthstone', type: 'text', admin: { description: 'e.g. March' } },
    {
      name: 'summary',
      type: 'textarea',
      admin: { description: 'One or two sentences for menus and stone pages.' },
    },
    {
      // Gem Guide page (spec 6). Drafted for review; only "Published" guides show on the site.
      name: 'guide',
      type: 'group',
      label: 'Gem Guide',
      admin: { description: 'The Gem Guide page for this gem. Plain text: leave a blank line between paragraphs.' },
      fields: [
        { name: 'preview', type: 'ui', admin: { components: { Field: '@/components/admin/GuidePreviewLink#GuidePreviewLink' } } },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'No guide', value: 'none' },
            { label: 'Draft (not on the site)', value: 'draft' },
            { label: 'Published', value: 'published' },
          ],
        },
        { name: 'species', type: 'text', admin: { description: 'Mineral, e.g. Beryl' } },
        { name: 'overview', type: 'textarea' },
        { name: 'colors', type: 'textarea' },
        { name: 'origins', type: 'textarea' },
        { name: 'treatments', type: 'textarea' },
        { name: 'care', type: 'textarea' },
        { name: 'buying', type: 'textarea', label: 'Buying tips' },
        { name: 'sources', type: 'text', admin: { description: 'Where the facts come from (shown small at the end).' } },
      ],
    },
  ],
  'The gem tree: families, gems, types. Stones link to the most specific one.',
)

/** Works out urlGem (see the field above) from the node and its parents. */
const setUrlGem: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const slug = data.slug ?? originalDoc?.slug
  if (data.menuGem ?? originalDoc?.menuGem) return { ...data, urlGem: slug }
  let parent: unknown = 'parent' in data ? data.parent : originalDoc?.parent
  for (let depth = 0; parent && depth < 8; depth++) {
    const id = typeof parent === 'object' ? (parent as { id: number }).id : (parent as number)
    const p = await req.payload.findByID({ collection: 'gem-types', id, depth: 0, overrideAccess: true, req })
    if (p.menuGem) return { ...data, urlGem: p.slug }
    parent = p.parent
  }
  return { ...data, urlGem: slug }
}

/** When a node's address gem changes, its children work theirs out again. */
const cascadeUrlGem: CollectionAfterChangeHook = async ({ doc, previousDoc, req, context }) => {
  if (!previousDoc || previousDoc.urlGem === doc.urlGem) return doc
  const children = await req.payload.find({
    collection: 'gem-types',
    where: { parent: { equals: doc.id } },
    depth: 0,
    limit: 500,
    overrideAccess: true,
    req,
  })
  for (const child of children.docs) {
    await req.payload.update({
      collection: 'gem-types',
      id: child.id,
      data: { name: child.name },
      overrideAccess: true,
      req,
      context,
    })
  }
  return doc
}

export const GemTypes: CollectionConfig = {
  ...gemTypesBase,
  admin: {
    ...gemTypesBase.admin,
    defaultColumns: ['name', 'level', 'parent', 'stoneCount', 'menuGem', 'status', 'order'],
    listSearchableFields: ['name', 'aliases', 'species'],
  },
  // Seller suggestions stay hidden until approved (B4)
  access: { ...gemTypesBase.access, read: approvedOrStaff },
  hooks: {
    ...gemTypesBase.hooks,
    beforeChange: [setUrlGem],
    afterChange: [...(gemTypesBase.hooks?.afterChange ?? []), cascadeUrlGem],
  },
}

export const Origins = choiceList(
  'origins',
  { singular: 'Origin', plural: 'Origins' },
  [
    { name: 'country', type: 'text', required: true, defaultValue: 'Pakistan' },
    { name: 'region', type: 'text', admin: { description: 'e.g. Gilgit-Baltistan' } },
    {
      name: 'mapPosition',
      type: 'group',
      admin: { description: 'Position on the origin map, 0–100 from the left and from the top.' },
      fields: [
        { name: 'x', type: 'number', min: 0, max: 100 },
        { name: 'y', type: 'number', min: 0, max: 100 },
      ],
    },
    { name: 'story', type: 'textarea' },
    { name: 'photos', type: 'upload', relationTo: 'media', hasMany: true },
  ],
  'Gem localities. Only add facts you can stand behind.',
)

export const Treatments = choiceList(
  'treatments',
  { singular: 'Treatment', plural: 'Treatments' },
  [
    {
      name: 'isNone',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Tick for "None" (untreated). Powers the "untreated only" filter.' },
    },
    { name: 'explanation', type: 'textarea', admin: { description: 'Plain-English explanation for buyers.' } },
  ],
  'Every listing must disclose its treatment.',
)

export const Shapes = choiceList('shapes', { singular: 'Shape', plural: 'Shapes' }, [
  {
    name: 'artShape',
    type: 'select',
    required: true,
    defaultValue: 'oval',
    options: GEM_ART_SHAPES.map((s) => ({ label: s[0].toUpperCase() + s.slice(1), value: s })),
    admin: { description: 'Which outline the placeholder drawing uses.' },
  },
])

/** Swatch colors: a hex value, optionally a second one for a subtle gradient. */
const swatch: Field[] = [
  {
    type: 'row',
    fields: [
      { ...hex, name: 'hex', label: 'Swatch color', defaultValue: '#A9A9B4' },
      {
        name: 'hex2',
        type: 'text',
        label: 'Second color (optional)',
        admin: { description: 'Makes the swatch a subtle gradient.' },
      },
    ],
  },
]

export const ColorFamilies = choiceList(
  'color-families',
  { singular: 'Color family', plural: 'Color families' },
  [
    ...swatch,
    { name: 'description', type: 'textarea' },
    {
      name: 'spectrum',
      type: 'checkbox',
      defaultValue: false,
      label: 'Part of the spectrum',
      admin: { description: 'Hues in spectrum order on the color explorer. Neutrals and multicolor stay beside it.' },
    },
  ],
  'Colors at the top level. Every stone belongs to one.',
)

export const ColorShades = choiceList(
  'color-shades',
  { singular: 'Color shade', plural: 'Color shades' },
  [
    { name: 'family', type: 'relationship', relationTo: 'color-families', required: true, index: true },
    ...swatch,
    { name: 'synonyms', type: 'text', hasMany: true, admin: { description: 'Other names buyers search for.' } },
    { name: 'description', type: 'textarea' },
    { name: 'gems', type: 'relationship', relationTo: 'gem-types', hasMany: true, label: 'Gems that commonly show it' },
    {
      name: 'labOnly',
      type: 'checkbox',
      defaultValue: false,
      label: 'Lab-only term',
      admin: {
        description: 'Defined by labs, such as pigeon\'s blood. Sellers cannot choose it: staff set it when the lab report states it.',
      },
    },
    { name: 'labDefinition', type: 'textarea', admin: { condition: (d) => Boolean(d?.labOnly) } },
    { name: 'sources', type: 'text', hasMany: true, admin: { description: 'Links that back up this name.' } },
  ],
  'Trade names for colors, grouped by family. Only names really used in the gem trade.',
)

export const Labs = choiceList('labs', { singular: 'Lab', plural: 'Labs' }, [
  { name: 'website', type: 'text' },
  {
    name: 'verifyUrlTemplate',
    type: 'text',
    admin: {
      description: 'Report check link, with {report} where the report number goes. Leave empty if none.',
    },
  },
])
