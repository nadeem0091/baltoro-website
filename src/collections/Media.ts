import type { Access, CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone, isSellerUser, isStaffUser, staffField } from '@/access'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const staffOrUploader: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (!user || !isSellerUser(user)) return false
  return { uploadedBy: { equals: user.id } }
}

// Local storage for now; moves to Cloudinary once the account is connected (Phase 1).
export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  admin: { group: 'Content' },
  access: {
    create: ({ req: { user } }) => isStaffUser(user) || isSellerUser(user),
    delete: staffOrUploader,
    read: anyone,
    update: staffOrUploader,
  },
  hooks: {
    beforeChange: [
      ({ req, operation, data }) => {
        if (operation === 'create' && req.user) data.uploadedBy = req.user.id
        return data
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      admin: { description: 'Describe what is in the picture. Filled automatically for stone photos.' },
    },
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
    {
      name: 'uploadedBy',
      type: 'relationship',
      relationTo: 'users',
      access: { create: () => false, update: () => false, read: staffField },
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
  upload: {
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic', 'image/heif', 'video/mp4', 'video/quicktime', 'application/pdf'],
    imageSizes: [
      { name: 'thumbnail', width: 300 },
      { name: 'square', width: 500, height: 500 },
      { name: 'small', width: 600 },
      { name: 'medium', width: 900 },
      { name: 'large', width: 1400 },
      { name: 'og', width: 1200, height: 630, crop: 'center' },
    ],
  },
}
