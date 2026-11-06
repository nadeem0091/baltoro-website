/**
 * What the origins maps and lists may show (Update 02+03 D). Built only from public fields:
 * names, area-level coordinates (0.1°), counts of stones on sale and gem names. No seller,
 * price or exact location ever goes into it. Safe to pass to client components.
 */
export type OriginKind = 'country' | 'region' | 'locality'

export type MapPoint = {
  slug: string
  name: string
  kind: OriginKind
  country: string | null
  region: string | null
  lat: number
  lng: number
  /** Position on the world drawing (public/maps/world.svg units) */
  x: number
  y: number
  /** Position on the Gilgit-Baltistan drawing (0–100), when it is on it */
  gb: { x: number; y: number } | null
  /** Stones on sale from exactly this place */
  count: number
  gems: { name: string; slug: string }[]
}

export type OriginListNode = {
  slug: string
  name: string
  kind: OriginKind
  /** Stones on sale here and in every place beneath it */
  total: number
  mapped: boolean
  children: OriginListNode[]
}

export type OriginMapData = { points: MapPoint[]; tree: OriginListNode[] }

export const ORIGIN_KIND_LABEL: Record<OriginKind, string> = {
  country: 'Country',
  region: 'Region',
  locality: 'Locality',
}
