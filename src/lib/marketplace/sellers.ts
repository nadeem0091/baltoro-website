import type { Payload } from 'payload'

import { audit } from '@/lib/audit'
import { countryName } from '@/lib/countries'
import { notifyTeam, notifyUser } from '@/lib/commerce/notify'
import type { User } from '@/payload-types'

export class MarketplaceError extends Error {}

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

async function uniqueSlug(payload: Payload, base: string) {
  let slug = slugify(base) || 'shop'
  for (let i = 2; i < 50; i++) {
    const taken = await payload.count({ collection: 'seller-profiles', where: { slug: { equals: slug } }, overrideAccess: true })
    if (!taken.totalDocs) return slug
    slug = `${slugify(base)}-${i}`
  }
  return `${slugify(base)}-${Date.now()}`
}

/**
 * The Owner's decision on a seller application (spec 9.3). Approving creates
 * the shop (New level, Verified Seller), adds the Seller role, and emails them.
 */
export async function decideApplication(
  payload: Payload,
  { applicationId, decision, owner, note }: { applicationId: number; decision: 'approve' | 'reject' | 'more_info'; owner: User; note?: string },
) {
  if (!owner.roles?.includes('owner')) throw new MarketplaceError('Only the Owner can decide applications.')
  const app = await payload.findByID({ collection: 'seller-applications', id: applicationId, depth: 0, overrideAccess: true })
  if (!app) throw new MarketplaceError('Application not found.')
  if (app.status === 'approved') throw new MarketplaceError('This application is already approved.')
  if ((decision === 'reject' || decision === 'more_info') && !note?.trim()) throw new MarketplaceError('Please write a short note for the applicant.')
  const userId = typeof app.user === 'object' ? app.user.id : app.user
  const now = new Date().toISOString()

  if (decision === 'approve') {
    const user = await payload.findByID({ collection: 'users', id: userId, depth: 0, overrideAccess: true })
    const profile = await payload.create({
      collection: 'seller-profiles',
      overrideAccess: true,
      data: {
        shopName: app.shopName,
        slug: await uniqueSlug(payload, app.shopName),
        user: userId,
        status: 'active',
        level: 'new',
        verified: true,
        verifiedAt: now,
        about: app.about,
        location: { city: app.city, country: countryName(app.country) }, // the form sends a code, e.g. PK
        specialties: (app.specialties ?? []).map((g) => (typeof g === 'object' ? g.id : g)),
        payoutMethod: typeof app.payoutMethod === 'object' ? app.payoutMethod?.id : app.payoutMethod,
      },
    })
    await payload.update({
      collection: 'users',
      id: userId,
      overrideAccess: true,
      data: {
        roles: [...new Set([...(user.roles ?? []), 'seller' as const])],
        sellerProfile: profile.id,
        phone: user.phone || app.phone,
      },
    })
  }

  await payload.update({
    collection: 'seller-applications',
    id: app.id,
    overrideAccess: true,
    data: {
      status: decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'more_info',
      decisionNote: note?.trim() || null,
      decidedAt: now,
    },
  })
  await audit(payload, undefined, {
    summary: `Seller application "${app.shopName}": ${decision}`,
    collectionSlug: 'seller-applications',
    documentId: app.id,
    field: 'status',
    before: app.status,
    after: decision,
    actorLabel: `owner (user ${owner.id})`,
  })
  const messages = {
    approve: {
      title: 'Welcome to BALTORO: your seller account is open',
      lines: [
        'Your shop is ready and carries the Verified Seller mark.',
        'As a new seller, each listing is reviewed by BALTORO before it goes live, and stones come to BALTORO before reaching the buyer.',
      ],
      link: '/account/selling',
      linkLabel: 'Open your seller area',
    },
    reject: { title: 'Your seller application', lines: [note ?? ''], link: '/sell', linkLabel: 'About selling on BALTORO' },
    more_info: {
      title: 'We need a little more information',
      lines: [note ?? '', 'Please reply from your seller application page.'],
      link: '/account/selling/apply',
      linkLabel: 'Update your application',
    },
  }[decision]
  await notifyUser(payload, userId, { type: `seller.application.${decision}`, ...messages })
}

/** Called after a new application is submitted. */
export async function announceApplication(payload: Payload, shopName: string, id: number) {
  await notifyTeam(payload, {
    type: 'team.seller_application',
    title: `New seller application: ${shopName}`,
    lines: ['Please check the documents and decide.'],
    link: `/admin/collections/seller-applications/${id}`,
    linkLabel: 'Open the application',
  })
}

export type PrivateFile = { data: Buffer; mimetype: string; name: string; size: number }
export const DOC_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf']
export const MAX_DOC = 10 * 1024 * 1024

export type PayoutInput = { type: 'iban' | 'jazzcash' | 'easypaisa' | 'payoneer' | 'wire'; accountName: string; details: string }

const PAYOUT_NAMES: Record<PayoutInput['type'], string> = {
  iban: 'Bank account',
  jazzcash: 'JazzCash',
  easypaisa: 'Easypaisa',
  payoneer: 'Payoneer',
  wire: 'International wire',
}

/** "JazzCash ••• 4567": enough to recognise, never the full number. */
export function payoutLabel(p: PayoutInput) {
  const digits = p.details.replace(/[^0-9A-Za-z]/g, '')
  return `${PAYOUT_NAMES[p.type]} ••• ${digits.slice(-4)}`
}

function checkDoc(f: PrivateFile, what: string) {
  if (!f.size) throw new MarketplaceError(`Please add ${what}.`)
  if (f.size > MAX_DOC) throw new MarketplaceError(`The file for ${what} is over 10 MB. Please send a smaller photo.`)
  if (!DOC_TYPES.includes(f.mimetype)) throw new MarketplaceError('Use a JPG, PNG or HEIC photo, or a PDF.')
}

async function storeDoc(payload: Payload, user: User, f: PrivateFile, purpose: 'id' | 'selfie' | 'business') {
  // Private bucket only (R2). Images are re-encoded by sharp on upload, which drops EXIF/GPS.
  const ext = f.mimetype === 'application/pdf' ? 'pdf' : 'jpg'
  const doc = await payload.create({
    collection: 'id-documents',
    overrideAccess: true,
    data: { purpose, uploadedBy: user.id },
    file: { ...f, name: `${purpose}-u${user.id}-${Date.now()}.${ext}` },
  })
  return doc.id
}

async function createPayoutMethod(payload: Payload, user: User, p: PayoutInput) {
  const doc = await payload.create({
    collection: 'payout-methods',
    overrideAccess: true,
    data: { user: user.id, type: p.type, label: payoutLabel(p), accountName: p.accountName.trim().slice(0, 120), details: p.details.trim().slice(0, 1000) },
  })
  return doc.id
}

/**
 * A buyer applies to sell (spec 9.3). One open application at a time; after
 * "more information" they send it again with new documents.
 */
export async function submitApplication(
  payload: Payload,
  {
    user,
    data,
    idDocument,
    selfie,
    business = [],
    payoutMethod,
  }: {
    user: User
    data: { shopName: string; about: string; city: string; country: string; phone: string; sellerType: string; specialties: number[] }
    idDocument: PrivateFile
    selfie: PrivateFile
    business?: PrivateFile[]
    payoutMethod: PayoutInput
  },
) {
  if (!user._verified) throw new MarketplaceError('Please confirm your email address first.')
  if (user.roles?.includes('seller')) throw new MarketplaceError('You are already a seller.')
  const open = await payload.find({
    collection: 'seller-applications',
    where: { and: [{ user: { equals: user.id } }, { status: { in: ['submitted', 'more_info'] } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const previous = open.docs[0]
  if (previous?.status === 'submitted') throw new MarketplaceError('Your application is already with us. We will email you.')
  checkDoc(idDocument, 'your ID document')
  checkDoc(selfie, 'the selfie holding your ID')
  for (const b of business.slice(0, 3)) checkDoc(b, 'the business document')

  const docs = {
    idDocument: await storeDoc(payload, user, idDocument, 'id'),
    selfie: await storeDoc(payload, user, selfie, 'selfie'),
    business: await Promise.all(business.slice(0, 3).map((b) => storeDoc(payload, user, b, 'business'))),
  }
  const pm = await createPayoutMethod(payload, user, payoutMethod)
  const fields = {
    shopName: data.shopName,
    about: data.about,
    city: data.city,
    country: data.country,
    phone: data.phone,
    sellerType: data.sellerType as 'miner',
    specialties: data.specialties,
    documents: docs,
    payoutMethod: pm,
    agreementAccepted: true,
    agreementVersion: '2026-10',
    status: 'submitted' as const,
  }
  const app = previous
    ? await payload.update({ collection: 'seller-applications', id: previous.id, overrideAccess: true, data: fields })
    : await payload.create({ collection: 'seller-applications', overrideAccess: true, data: { ...fields, user: user.id } })
  if (!user.phone) await payload.update({ collection: 'users', id: user.id, overrideAccess: true, data: { phone: data.phone } })
  await audit(payload, undefined, {
    summary: `Seller application ${previous ? 'resubmitted' : 'submitted'}: ${data.shopName}`,
    collectionSlug: 'seller-applications',
    documentId: app.id,
    field: 'status',
    after: 'submitted',
    actorLabel: `user ${user.id}`,
  })
  await announceApplication(payload, data.shopName, app.id)
  return app
}

async function ownProfile(payload: Payload, user: User) {
  const id = typeof user.sellerProfile === 'object' ? user.sellerProfile?.id : user.sellerProfile
  if (!user.roles?.includes('seller') || !id) throw new MarketplaceError('Only sellers can do this.')
  return payload.findByID({ collection: 'seller-profiles', id, depth: 0, overrideAccess: true })
}

/** Storefront text and pictures (spec 9.5). Name, level and marks stay with BALTORO. */
export async function updateStorefront(
  payload: Payload,
  { user, tagline, about, specialties, logo, banner }: { user: User; tagline?: string; about?: string; specialties?: number[]; logo?: number | null; banner?: number | null },
) {
  const profile = await ownProfile(payload, user)
  const media = [logo, banner].filter((m): m is number => typeof m === 'number')
  if (media.length) {
    const owned = await payload.count({ collection: 'media', where: { and: [{ id: { in: media } }, { uploadedBy: { equals: user.id } }] }, overrideAccess: true })
    if (owned.totalDocs !== new Set(media).size) throw new MarketplaceError('One of the pictures is not yours.')
  }
  const rel = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number | null | undefined))
  await payload.update({
    collection: 'seller-profiles',
    id: profile.id,
    overrideAccess: true,
    data: {
      tagline: tagline?.trim().slice(0, 120) || null,
      about: about?.trim().slice(0, 4000) || null,
      specialties: specialties?.slice(0, 12),
      logo: logo === undefined ? rel(profile.logo) : logo,
      banner: banner === undefined ? rel(profile.banner) : banner,
    },
  })
}

/** New payout details replace the old ones. The Owner is told, since this is a classic fraud move. */
export async function changePayoutMethod(payload: Payload, { user, method }: { user: User; method: PayoutInput }) {
  const profile = await ownProfile(payload, user)
  const pm = await createPayoutMethod(payload, user, method)
  await payload.update({ collection: 'seller-profiles', id: profile.id, overrideAccess: true, data: { payoutMethod: pm } })
  await audit(payload, undefined, {
    summary: `Payout details changed for ${profile.shopName}`,
    collectionSlug: 'seller-profiles',
    documentId: profile.id,
    field: 'payoutMethod',
    after: payoutLabel(method),
    actorLabel: `seller (user ${user.id})`,
  })
  await notifyTeam(payload, {
    type: 'team.payout_method',
    title: `Payout details changed: ${profile.shopName}`,
    lines: ['Please confirm with the seller before the next payout.'],
    link: `/admin/collections/seller-profiles/${profile.id}`,
    linkLabel: 'Open the shop',
  })
}
