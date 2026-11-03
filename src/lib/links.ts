/**
 * Canonical URLs (spec 13): /gems/aquamarine/4-21-ct-oval-aquamarine-bal-aq-00012.
 * A stone's address uses its gem's urlGem: a Rubellite stone stays at /gems/tourmaline/… (Update 02+03 B5).
 */
export const stoneHref = (s: { slug: string; gem: { slug: string; urlSlug?: string | null } }) =>
  `/gems/${s.gem.urlSlug || s.gem.slug}/${s.slug}`
export const gemHref = (slug: string) => `/gems/${slug}`
export const colorHref = (slug: string) => `/color/${slug}`
export const originHref = (slug: string) => `/origin/${slug}`
export const formHref = (slug: string) => `/form/${slug}`
export const sellerHref = (slug: string) => `/sellers/${slug}`
