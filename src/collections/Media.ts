import type { Access, CollectionConfig, Where } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { isSellerUser, isStaffUser, staffField } from '@/access'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const staffOrUploader: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  if (!user || !isSellerUser(user)) return false
  return { uploadedBy: { equals: user.id } }
}

/** Message attachments are not listed publicly: only their uploader and staff read them here (participants get them via the conversation). */
const readMedia: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  // Older files have no purpose set: they are public
  const notPrivate: Where = { or: [{ purpose: { exists: false } }, { purpose: { not_equals: 'message' } }] }
  if (!user || user.collection !== 'users') return notPrivate
  return { or: [notPrivate, { uploadedBy: { equals: user.id } }] }
}

// Files are stored on Cloudinary (see payload.config plugins and src/lib/cloudinary).
export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  admin: { group: 'Content' },
  access: {
    create: ({ req: { user } }) => isStaffUser(user) || isSellerUser(user),
    delete: staffOrUploader,
    read: readMedia,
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
      name: 'purpose',
      type: 'select',
      defaultValue: 'public',
      index: true,
      options: [
        { label: 'Public', value: 'public' },
        { label: 'Message attachment', value: 'message' },
      ],
      access: { create: () => false, update: () => false },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'phash',
      type: 'text',
      index: true,
      access: { read: staffField, create: () => false, update: () => false },
      admin: { hidden: true },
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
    // Sellers' files arrive straight from the browser to Cloudinary and are registered afterwards
    filesRequiredOnCreate: false,
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: ({ doc }) =>
      typeof doc.url === 'string' && doc.url.includes('res.cloudinary.com')
        ? doc.url.replace('/upload/', '/upload/c_fill,w_240,h_240,f_auto,q_auto/').replace(/\.(mp4|mov)$/i, '.jpg')
        : (doc.url as string),
    focalPoint: true,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic', 'image/heif', 'video/mp4', 'video/quicktime', 'application/pdf'],
    // Sizes and formats come from Cloudinary on delivery, so Payload stores one file.
    // resizeOptions makes sharp re-encode the original, which strips EXIF/GPS metadata.
    resizeOptions: { width: 5000, height: 5000, fit: 'inside', withoutEnlargement: true },
    imageSizes: [],
  },
}
