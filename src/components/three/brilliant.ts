import * as THREE from 'three'

/**
 * A round brilliant cut built facet by facet (8-fold symmetry, 57 facets):
 * table, 8 stars, 8 kites (bezels), 16 upper girdles, a thin girdle band,
 * 8 pavilion mains and 16 lower girdles. Proportions follow a classic cut:
 * table ≈ 55% of diameter, crown ≈ 16%, pavilion ≈ 43%.
 */
export function brilliantGeometry(): THREE.BufferGeometry {
  const R = 1
  const yGirdleTop = 0.015
  const yGirdleBottom = -0.015
  const yTable = 0.32
  const yCulet = -0.86
  const rTable = 0.55
  const rStar = 0.77
  const yStar = yTable - ((rStar - rTable) / (R - rTable)) * (yTable - yGirdleTop) * 0.92
  const rLower = 0.2
  const yLower = yGirdleBottom + (yCulet - yGirdleBottom) * (1 - rLower)

  const p = (r: number, deg: number, y: number) =>
    new THREE.Vector3(r * Math.cos((deg * Math.PI) / 180), y, r * Math.sin((deg * Math.PI) / 180))
  const T = (k: number) => p(rTable, k * 45 + 22.5, yTable)
  const S = (k: number) => p(rStar, k * 45, yStar)
  const G = (j: number) => p(R, j * 22.5, yGirdleTop)
  const Gb = (j: number) => p(R, j * 22.5, yGirdleBottom)
  const L = (k: number) => p(rLower, k * 45 + 22.5, yLower)
  const culet = new THREE.Vector3(0, yCulet, 0)
  const tableCenter = new THREE.Vector3(0, yTable, 0)

  const tris: THREE.Vector3[][] = []
  const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => tris.push([a, b, c], [a, c, d])

  for (let k = 0; k < 8; k++) {
    tris.push([tableCenter, T(k), T(k + 1)]) // table
    tris.push([T(k - 1), S(k), T(k)]) // star
    quad(T(k), S(k), G(2 * k + 1), S(k + 1)) // kite (bezel)
    tris.push([S(k), G(2 * k), G(2 * k + 1)]) // upper girdle facets
    tris.push([S(k), G(2 * k - 1), G(2 * k)])
    quad(L(k - 1), Gb(2 * k), L(k), culet) // pavilion main
    tris.push([L(k), Gb(2 * k), Gb(2 * k + 1)]) // lower girdle facets
    tris.push([L(k), Gb(2 * k + 1), Gb(2 * k + 2)])
  }
  for (let j = 0; j < 16; j++) quad(G(j), G(j + 1), Gb(j + 1), Gb(j)) // girdle band

  // Wind every face outward (the stone is convex around this centre)
  const centre = new THREE.Vector3(0, -0.2, 0)
  const positions: number[] = []
  const ab = new THREE.Vector3()
  const ac = new THREE.Vector3()
  const n = new THREE.Vector3()
  const mid = new THREE.Vector3()
  for (const [a, b, c] of tris) {
    ab.subVectors(b, a)
    ac.subVectors(c, a)
    n.crossVectors(ab, ac)
    mid.copy(a).add(b).add(c).divideScalar(3).sub(centre)
    const [x, y, z] = n.dot(mid) >= 0 ? [a, b, c] : [a, c, b]
    positions.push(x.x, x.y, x.z, y.x, y.y, y.z, z.x, z.y, z.z)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.computeVertexNormals() // unshared vertices → flat, crisp facets
  return g
}
