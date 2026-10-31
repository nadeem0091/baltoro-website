import type { CollectionConfig, Field } from 'payload'
import { slugField } from 'payload'

import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidateTag } from 'next/cache'

import { anyone, staffOnly } from '@/access'
import { colorFamilyOptions } from '@/domain/colors'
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

export const GemTypes = choiceList(
  'gem-types',
  { singular: 'Gem type', plural: 'Gem types' },
  [
    { name: 'urduName', type: 'text', admin: { description: 'Optional, e.g. یاقوت' } },
    hex,
    { name: 'colorFamily', type: 'select', options: colorFamilyOptions, admin: { description: 'Usual color family' } },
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
)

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
