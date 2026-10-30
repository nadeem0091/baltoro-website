import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary'
import path from 'path'

/**
 * Payload storage adapter for Cloudinary (public photos, videos, certificate PDFs).
 * Payload has no official Cloudinary adapter, so this is ours (see DECISIONS.md).
 *
 * - Images are re-encoded by sharp before upload (Media.resizeOptions), which drops
 *   EXIF/GPS metadata. Cloudinary transforms delivered on the site (f_auto, q_auto,
 *   widths) also never carry metadata.
 * - Private files (ID documents, payment proofs) never use this adapter.
 */

const cloudName = process.env.CLOUDINARY_CLOUD_NAME
const FOLDER = 'baltoro/media'

export const cloudinaryConfigured = Boolean(
  cloudName && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
)

cloudinary.config({
  cloud_name: cloudName,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

export type CloudinaryResource = 'image' | 'video'

export function resourceTypeFor(mimeType?: string | null): CloudinaryResource {
  return mimeType?.startsWith('video/') ? 'video' : 'image'
}

export function publicIdFor(filename: string) {
  return `${FOLDER}/${path.parse(filename).name}`
}

/** Base delivery URL; pages add transformations through the image loader. */
export function cloudinaryUrl(filename: string, mimeType?: string | null) {
  const type = resourceTypeFor(mimeType)
  const ext = path.extname(filename).slice(1).toLowerCase()
  // Phone videos (MOV/HEVC) are delivered as MP4 so they play in every browser
  const deliverExt = type === 'video' ? 'mp4' : ext
  return `https://res.cloudinary.com/${cloudName}/${type}/upload/${publicIdFor(filename)}.${deliverExt}`
}

function uploadBuffer(buffer: Buffer, opts: Record<string, unknown>, large: boolean) {
  return new Promise<UploadApiResponse>((resolve, reject) => {
    const done = (err?: unknown, res?: UploadApiResponse) => (err || !res ? reject(err) : resolve(res))
    const stream = large
      ? cloudinary.uploader.upload_chunked_stream({ ...opts, chunk_size: 6_000_000 }, done)
      : cloudinary.uploader.upload_stream(opts, done)
    stream.end(buffer)
  })
}

export const cloudinaryAdapter: Adapter = () => ({
  name: 'cloudinary',
  handleUpload: async ({ file }) => {
    const resource_type = resourceTypeFor(file.mimeType)
    await uploadBuffer(
      file.buffer,
      {
        public_id: publicIdFor(file.filename),
        resource_type,
        overwrite: true,
        invalidate: true,
        // Generate an MP4 rendition and poster up front so the first visitor never waits
        ...(resource_type === 'video'
          ? { eager: [{ format: 'mp4', video_codec: 'h264', quality: 'auto' }, { format: 'jpg', start_offset: '0' }], eager_async: true }
          : {}),
      },
      file.filesize > 20_000_000,
    )
  },
  handleDelete: async ({ filename, doc }) => {
    await cloudinary.uploader.destroy(publicIdFor(filename), {
      resource_type: resourceTypeFor((doc as { mimeType?: string }).mimeType),
      invalidate: true,
    })
  },
  generateURL: ({ filename, data }) => cloudinaryUrl(filename, data?.mimeType),
  staticHandler: async (req, { params, doc }) => {
    const mimeType = (doc as { mimeType?: string } | undefined)?.mimeType
    return Response.redirect(cloudinaryUrl(params.filename, mimeType), 302)
  },
})
