/** Canonical URLs (spec 13): /gems/aquamarine/4-21-ct-oval-aquamarine-bal-aq-00012 */
export const stoneHref = (s: { slug: string; gem: { slug: string } }) => `/gems/${s.gem.slug}/${s.slug}`
export const gemHref = (slug: string) => `/gems/${slug}`
export const colorHref = (slug: string) => `/color/${slug}`
export const originHref = (slug: string) => `/origin/${slug}`
export const formHref = (slug: string) => `/form/${slug}`
export const sellerHref = (slug: string) => `/sellers/${slug}`
