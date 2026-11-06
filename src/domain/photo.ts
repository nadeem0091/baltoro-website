/**
 * Photo checks for sellers (Update 02+03 E9): too small, or probably blurred. Advice only:
 * a seller can still use the photo. Sharpness is the variance of the Laplacian of a small
 * grey copy: sharp edges give high values, a soft photo gives low ones.
 */
export const MIN_LONG_SIDE = 1200
export const BLUR_THRESHOLD = 60

/** Variance of the 4-neighbour Laplacian over a greyscale image (values 0–255). */
export function sharpness(grey: ArrayLike<number>, width: number, height: number): number {
  if (width < 3 || height < 3) return 0
  let sum = 0
  let sumSq = 0
  let n = 0
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      const v = grey[i - width] + grey[i + width] + grey[i - 1] + grey[i + 1] - 4 * grey[i]
      sum += v
      sumSq += v * v
      n++
    }
  }
  const mean = sum / n
  return sumSq / n - mean * mean
}

/** RGBA pixels → grey (Rec. 601 luma). */
export function toGrey(rgba: ArrayLike<number>, width: number, height: number): Float32Array {
  const out = new Float32Array(width * height)
  for (let i = 0; i < out.length; i++) out[i] = 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]
  return out
}

export type PhotoWarning = 'small' | 'blurry'

export function photoWarnings(p: { width: number; height: number; sharpness: number | null }): PhotoWarning[] {
  const out: PhotoWarning[] = []
  if (Math.max(p.width, p.height) < MIN_LONG_SIDE) out.push('small')
  if (p.sharpness !== null && p.sharpness < BLUR_THRESHOLD) out.push('blurry')
  return out
}
