'use client'

import { useRef, useState } from 'react'

import { registerUpload, signUpload, type UploadKind } from '@/app/(frontend)/actions/uploads'
import { photoWarnings, sharpness, toGrey, type PhotoWarning } from '@/domain/photo'
import { cn } from '@/utilities/ui'

/** warnings: photo advice for the seller (E9), never a reason to refuse the file */
export type UploadedMedia = { id: number; url: string; kind: UploadKind; warnings?: PhotoWarning[] }

type Item = {
  key: string
  name: string
  kind: UploadKind
  progress: number
  status: 'preparing' | 'uploading' | 'retrying' | 'done' | 'error'
  error?: string
  preview?: string
  file: File | Blob
}

const CHUNK = 2 * 1024 * 1024 // small pieces for weak mobile connections
const MAX_VIDEO = 100 * 1024 * 1024
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * Is the photo big and sharp enough? Measured on a small copy of its middle half, where the
 * stone usually is, so a plain background does not count as blur (E9).
 */
function checkPhoto(bitmap: ImageBitmap): PhotoWarning[] {
  try {
    const crop = { x: bitmap.width / 4, y: bitmap.height / 4, w: bitmap.width / 2, h: bitmap.height / 2 }
    const scale = Math.min(1, 480 / Math.max(crop.w, crop.h))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(3, Math.round(crop.w * scale))
    canvas.height = Math.max(3, Math.round(crop.h * scale))
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(bitmap, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height)
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
    return photoWarnings({ width: bitmap.width, height: bitmap.height, sharpness: sharpness(toGrey(data, canvas.width, canvas.height), canvas.width, canvas.height) })
  } catch {
    return []
  }
}

/** Re-encodes a photo in the browser: smaller to send, and the GPS/EXIF data is dropped. */
async function prepareImage(file: File): Promise<{ blob: Blob; warnings: PhotoWarning[] }> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const warnings = checkPhoto(bitmap)
    const scale = Math.min(1, 3200 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.9))
    return { blob: blob ?? file, warnings }
  } catch {
    return { blob: file, warnings: [] } // e.g. HEIC on some browsers: Cloudinary still strips metadata on arrival
  }
}

async function uploadChunked(blob: Blob, kind: UploadKind, purpose: 'listing' | 'message', onProgress: (p: number, retrying: boolean) => void) {
  const sig = await signUpload(kind, purpose)
  const url = `https://api.cloudinary.com/v1_1/${sig.cloudName}/${sig.resourceType}/upload`
  const uploadId = `${sig.publicId.split('/').pop()}-${Date.now()}`
  let last: { public_id?: string } = {}
  for (let start = 0; start < blob.size; start += CHUNK) {
    const end = Math.min(start + CHUNK, blob.size)
    const body = new FormData()
    body.append('file', blob.slice(start, end))
    body.append('api_key', sig.apiKey)
    body.append('timestamp', String(sig.timestamp))
    body.append('signature', sig.signature)
    body.append('public_id', sig.publicId)
    body.append('transformation', sig.transformation)
    body.append('format', sig.format)
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          body,
          headers: { 'X-Unique-Upload-Id': uploadId, 'Content-Range': `bytes ${start}-${end - 1}/${blob.size}` },
        })
        if (!res.ok) throw new Error(`Upload failed (${res.status})`)
        last = await res.json()
        break
      } catch (e) {
        if (attempt >= 6) throw e
        onProgress(start / blob.size, true)
        await sleep(Math.min(30_000, 1000 * 2 ** attempt)) // wait longer each time the network drops
      }
    }
    onProgress(end / blob.size, false)
  }
  if (!last.public_id) throw new Error('Upload did not finish.')
  return registerUpload(sig.publicId, kind, purpose)
}

/**
 * Photo and video uploader for sellers (and message attachments). Shows each
 * file's progress, retries dropped pieces automatically, and offers Retry.
 */
export function DirectUpload({
  accept,
  purpose = 'listing',
  multiple = true,
  label,
  onUploaded,
}: {
  accept: 'image' | 'video' | 'both'
  purpose?: 'listing' | 'message'
  multiple?: boolean
  label: string
  onUploaded: (m: UploadedMedia) => void
}) {
  const [items, setItems] = useState<Item[]>([])
  const input = useRef<HTMLInputElement>(null)
  const update = (key: string, patch: Partial<Item>) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)))

  const run = async (item: Item) => {
    try {
      update(item.key, { status: 'preparing', error: undefined })
      const prepared = item.kind === 'image' && item.file instanceof File ? await prepareImage(item.file) : { blob: item.file, warnings: [] }
      const blob = prepared.blob
      update(item.key, { status: 'uploading', file: blob })
      const media = await uploadChunked(blob, item.kind, purpose, (p, retrying) =>
        update(item.key, { progress: p, status: retrying ? 'retrying' : 'uploading' }),
      )
      update(item.key, { status: 'done', progress: 1 })
      onUploaded({ ...media, warnings: prepared.warnings })
      window.setTimeout(() => setItems((list) => list.filter((i) => i.key !== item.key)), 1500)
    } catch (e) {
      update(item.key, { status: 'error', error: e instanceof Error ? e.message : 'Upload failed' })
    }
  }

  const add = (files: FileList | null) => {
    if (!files) return
    const next: Item[] = []
    for (const file of Array.from(files)) {
      const kind: UploadKind = file.type.startsWith('video/') ? 'video' : 'image'
      if (kind === 'video' && file.size > MAX_VIDEO) {
        next.push({ key: crypto.randomUUID(), name: file.name, kind, progress: 0, status: 'error', error: 'Videos must be under 100 MB (about one minute).', file })
        continue
      }
      next.push({
        key: crypto.randomUUID(),
        name: file.name,
        kind,
        progress: 0,
        status: 'preparing',
        preview: kind === 'image' ? URL.createObjectURL(file) : undefined,
        file,
      })
    }
    setItems((list) => [...list, ...next])
    next.filter((i) => i.status !== 'error').forEach(run)
    if (input.current) input.current.value = ''
  }

  const acceptAttr = accept === 'image' ? 'image/*' : accept === 'video' ? 'video/*' : 'image/*,video/*'

  return (
    <div className="grid gap-4">
      <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-mist/40 px-4 py-6 text-center hover:border-gold">
        <span className="text-ivory">{label}</span>
        <span className="text-[0.8125rem] text-mist">Tap to choose from your phone or camera</span>
        <input ref={input} type="file" accept={acceptAttr} multiple={multiple} className="sr-only" onChange={(e) => add(e.target.files)} />
      </label>
      {items.length ? (
        <ul className="grid gap-3" aria-live="polite">
          {items.map((i) => (
            <li key={i.key} className="grid grid-cols-[48px_1fr_auto] items-center gap-3">
              <div className="size-12 overflow-hidden bg-basalt">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {i.preview ? <img src={i.preview} alt="" className="h-full w-full object-cover" /> : <span className="label grid h-full place-items-center text-[0.5625rem] text-mist">Video</span>}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[0.8125rem] text-ivory">{i.name}</p>
                <div className="mt-1.5 h-1 bg-graphite">
                  <div className={cn('h-full transition-[width] duration-300', i.status === 'error' ? 'bg-error' : 'bg-gold')} style={{ width: `${Math.round(i.progress * 100)}%` }} />
                </div>
                <p className="mt-1 text-[0.75rem] text-mist">
                  {i.status === 'preparing'
                    ? 'Preparing…'
                    : i.status === 'uploading'
                      ? `${Math.round(i.progress * 100)}%`
                      : i.status === 'retrying'
                        ? 'Connection dropped, trying again…'
                        : i.status === 'done'
                          ? 'Uploaded'
                          : i.error}
                </p>
              </div>
              {i.status === 'error' && !i.error?.includes('100 MB') ? (
                <button type="button" onClick={() => run(i)} className="min-h-11 px-2 text-[0.8125rem] text-glacier underline-offset-4 hover:underline">
                  Retry
                </button>
              ) : (
                <span />
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
