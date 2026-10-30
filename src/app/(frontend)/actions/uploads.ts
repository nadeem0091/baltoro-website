'use server'

import configPromise from '@payload-config'
import { v2 as cloudinary } from 'cloudinary'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'

import { hashRemoteImage } from '@/lib/marketplace/fraud'
import { currentUser, rateLimit } from '@/lib/security'

/**
 * Direct, chunked uploads from the browser to Cloudinary (spec 9.5, 12):
 * the phone talks to Cloudinary in small pieces and can retry each one, which
 * survives weak mobile connections. Our server only signs the request and then
 * registers the finished file.
 *
 * Privacy: an "incoming transformation" re-encodes every file on arrival, so
 * the stored original carries no EXIF/GPS (spec 4.7).
 */

export type UploadKind = 'image' | 'video'
export type SignedUpload = {
  cloudName: string
  apiKey: string
  timestamp: number
  signature: string
  publicId: string
  resourceType: UploadKind
  transformation: string
  format: string
}

const MEDIA_FOLDER = 'baltoro/media'

async function uploader() {
  const user = await currentUser()
  if (!user || !user._verified) throw new Error('Please sign in with a confirmed email to upload.')
  const allowed = user.roles?.some((r) => r === 'seller' || r === 'owner' || r === 'staff')
  return { user, allowed: Boolean(allowed) }
}

export async function signUpload(kind: UploadKind, purpose: 'listing' | 'message' = 'listing'): Promise<SignedUpload> {
  const { user, allowed } = await uploader()
  if (purpose === 'listing' && !allowed) throw new Error('Only sellers can upload listing photos.')
  const payload = await getPayload({ config: configPromise })
  if (!(await rateLimit(payload, `upload:${user.id}`, 300, 24 * 3600))) throw new Error('Upload limit reached for today.')

  const publicId = `${MEDIA_FOLDER}/u${user.id}-${randomBytes(9).toString('base64url')}`
  const transformation = kind === 'image' ? 'c_limit,w_4000,h_4000,q_auto:best' : 'c_limit,w_1920,h_1920,vc_h264,q_auto'
  const format = kind === 'image' ? 'jpg' : 'mp4'
  const timestamp = Math.floor(Date.now() / 1000)
  const signature = cloudinary.utils.api_sign_request(
    { public_id: publicId, timestamp, transformation, format },
    process.env.CLOUDINARY_API_SECRET!,
  )
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    timestamp,
    signature,
    publicId,
    resourceType: kind,
    transformation,
    format,
  }
}

/** After the browser finishes: check the file is really there and ours, then record it as media. */
export async function registerUpload(publicId: string, kind: UploadKind, purpose: 'listing' | 'message' = 'listing', alt?: string) {
  const { user } = await uploader()
  if (!publicId.startsWith(`${MEDIA_FOLDER}/u${user.id}-`)) throw new Error('This file does not belong to you.')
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })
  const res = await cloudinary.api.resource(publicId, { resource_type: kind })
  const payload = await getPayload({ config: configPromise })
  const name = publicId.split('/').pop()!
  const media = await payload.create({
    collection: 'media',
    overrideAccess: true,
    user,
    data: {
      alt: alt?.slice(0, 200) || null,
      filename: `${name}.${res.format}`,
      mimeType: kind === 'image' ? `image/${res.format === 'jpg' ? 'jpeg' : res.format}` : 'video/mp4',
      filesize: res.bytes,
      width: res.width,
      height: res.height,
      uploadedBy: user.id,
      purpose: purpose === 'message' ? 'message' : 'public',
    },
  })
  if (kind === 'image' && media.url) {
    const phash = await hashRemoteImage(media.url)
    if (phash) await payload.update({ collection: 'media', id: media.id, data: { phash }, overrideAccess: true })
  }
  return { id: media.id, url: media.url ?? '', kind }
}
