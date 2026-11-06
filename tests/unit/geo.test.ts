import { geoEqualEarth } from 'd3-geo'
import { describe, expect, it } from 'vitest'

import frame from '@/components/maps/world-frame.json'
import { cluster, equalEarthRaw, fitBox, gbPosition, project, roundCoord, unproject } from '@/domain/geo'

describe('Equal Earth', () => {
  const d3 = geoEqualEarth().scale(frame.scale).translate([frame.tx, frame.ty])

  it.each([
    [75.6, 35.3],
    [80.7, 7.9],
    [-122.4, 37.8],
    [151.2, -33.9],
    [0, 0],
    [-179.9, 70],
  ])('matches d3-geo for %s, %s', (lng, lat) => {
    const ours = project(frame, lng, lat)
    const theirs = d3([lng, lat])!
    expect(ours.x).toBeCloseTo(theirs[0], 6)
    expect(ours.y).toBeCloseTo(theirs[1], 6)
  })

  it('round-trips through the inverse', () => {
    for (const [lng, lat] of [[75.6, 35.3], [-60, -20], [12.5, 64]]) {
      const p = project(frame, lng, lat)
      const back = unproject(frame, p.x, p.y)!
      expect(back.lng).toBeCloseTo(lng, 6)
      expect(back.lat).toBeCloseTo(lat, 6)
    }
  })

  it('says null off the globe', () => {
    expect(unproject(frame, -500, 10)).toBeNull()
  })

  it('puts the equator at y = 0 in raw units', () => {
    expect(equalEarthRaw(20, 0)[1]).toBe(0)
  })
})

describe('area-level coordinates', () => {
  it('rounds to 0.1 degree', () => {
    expect(roundCoord(35.42556)).toBe(35.4)
    expect(roundCoord(75.73306)).toBe(75.7)
    expect(roundCoord(-33.8688)).toBe(-33.9)
  })
})

describe('Gilgit-Baltistan drawing', () => {
  it('places Skardu and Hunza near their drawn spots', () => {
    const skardu = gbPosition(75.6, 35.3)!
    const hunza = gbPosition(74.7, 36.3)!
    expect(Math.abs(skardu.x - 57)).toBeLessThan(6)
    expect(Math.abs(skardu.y - 62)).toBeLessThan(6)
    expect(Math.abs(hunza.x - 30)).toBeLessThan(6)
    expect(Math.abs(hunza.y - 24)).toBeLessThan(6)
  })

  it('leaves places outside the drawing off it', () => {
    expect(gbPosition(80.7, 7.9)).toBeNull()
  })
})

describe('clustering', () => {
  it('groups close points and keeps far ones apart', () => {
    const out = cluster(
      [
        { id: 'a', x: 0, y: 0, weight: 3 },
        { id: 'b', x: 10, y: 0, weight: 1 },
        { id: 'c', x: 200, y: 0, weight: 1 },
      ],
      24,
    )
    expect(out).toHaveLength(2)
    expect(out[0]).toMatchObject({ ids: ['a', 'b'], weight: 4 })
    expect(out[1].ids).toEqual(['c'])
  })
})

describe('fitBox', () => {
  it('keeps the aspect ratio and stays inside the map', () => {
    const box = fitBox([{ x: 990, y: 10 }, { x: 995, y: 12 }], frame)
    expect(box.h / box.w).toBeCloseTo(frame.height / frame.width, 6)
    expect(box.x + box.w).toBeLessThanOrEqual(frame.width + 1e-9)
    expect(box.y).toBeGreaterThanOrEqual(0)
  })
})
