import type { ImageLoaderProps } from 'next/image'

/**
 * next/image loader: Cloudinary resizes and picks AVIF/WebP itself (f_auto, q_auto),
 * so images are not processed twice. Non-Cloudinary URLs pass through unchanged.
 */
export function cloudinaryLoader({ src, width, quality }: ImageLoaderProps) {
  if (!src.includes('res.cloudinary.com')) return src
  const q = quality ? `q_${quality}` : 'q_auto'
  return src.replace('/upload/', `/upload/f_auto,${q},c_limit,w_${width}/`)
}
