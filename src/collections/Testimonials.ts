import type { CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'

import { isStaffUser, staffOnly } from '@/access'

/**
 * Real client words only (spec 4.8: never fake reviews). The home section
 * stays hidden until at least one testimonial is published.
 */
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    group: 'Content',
    useAsTitle: 'name',
    defaultColumns: ['name', 'location', 'published'],
    description: 'Only add words a real client gave you, with their permission.',
  },
  access: {
    read: ({ req: { user } }) => (isStaffUser(user) ? true : { published: { equals: true } }),
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
  },
  hooks: {
    afterChange: [
      ({ doc, context }) => {
        if (!context.disableRevalidate) {
          try {
            revalidateTag('testimonials', 'max')
          } catch {
            // Outside a request: nothing cached
          }
        }
        return doc
      },
    ],
  },
  defaultSort: 'order',
  fields: [
    { name: 'quote', type: 'textarea', required: true, maxLength: 400 },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { description: 'As the client agreed, e.g. "Sarah K."' } },
        { name: 'location', type: 'text', admin: { description: 'e.g. New York' } },
      ],
    },
    { name: 'role', type: 'text', admin: { description: 'Optional, e.g. "Jewelry designer"' } },
    {
      name: 'permission',
      type: 'checkbox',
      required: true,
      label: 'The client gave permission to publish this',
      validate: (v: unknown) => (v === true ? true : 'Only publish testimonials you have permission to use.'),
    },
    { name: 'published', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
}
