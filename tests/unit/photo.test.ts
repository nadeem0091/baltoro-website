import { describe, expect, it } from 'vitest'

import { photoWarnings, sharpness, toGrey } from '@/domain/photo'

const W = 64
const H = 64
const image = (pixel: (x: number, y: number) => number) => {
  const g = new Float32Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = pixel(x, y)
  return g
}

describe('photo checks (E9)', () => {
  it('scores a sharp checkerboard far above a soft gradient', () => {
    const sharp = sharpness(image((x, y) => ((x >> 2) + (y >> 2)) % 2 ? 255 : 0), W, H)
    const soft = sharpness(image((x) => x * 2), W, H)
    expect(sharp).toBeGreaterThan(1000)
    expect(soft).toBeLessThan(1)
  })

  it('warns about small and blurry photos, never about good ones', () => {
    expect(photoWarnings({ width: 800, height: 600, sharpness: 500 })).toEqual(['small'])
    expect(photoWarnings({ width: 3000, height: 2000, sharpness: 10 })).toEqual(['blurry'])
    expect(photoWarnings({ width: 3000, height: 2000, sharpness: 500 })).toEqual([])
    expect(photoWarnings({ width: 3000, height: 2000, sharpness: null })).toEqual([])
  })

  it('turns RGBA into grey', () => {
    expect(Array.from(toGrey([255, 255, 255, 255, 0, 0, 0, 255], 2, 1)).map(Math.round)).toEqual([255, 0])
  })
})
