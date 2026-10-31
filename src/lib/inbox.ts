import type { Payload } from 'payload'

import { audit } from '@/lib/audit'
import { notifyTeam } from '@/lib/commerce/notify'
import type { User } from '@/payload-types'

/**
 * The site's inboxes (spec 11 and 6): contact messages, private-viewing
 * requests and "Sell to BALTORO" offers. Callers (server actions) check
 * Turnstile and rate limits first; this stores the request and tells the team.
 */

export type ContactInput = { name: string; email: string; phone?: string; country?: string; subject: string; message: string; stones?: string }

export async function submitContact(payload: Payload, input: ContactInput, user: User | null) {
  const doc = await payload.create({
    collection: 'inquiries',
    overrideAccess: true,
    data: { type: 'contact', status: 'new', ...input, user: user?.id ?? null },
  })
  await notifyTeam(
    payload,
    {
      type: 'team.contact',
      title: `New message: ${input.subject}`,
      lines: [`From ${input.name} (${input.email}).`, input.message.slice(0, 300)],
      link: `/admin/collections/inquiries/${doc.id}`,
      linkLabel: 'Open the message',
    },
    { includeStaff: true },
  )
  return doc
}

export type ViewingInput = {
  name: string
  email: string
  phone: string
  country?: string
  platform: 'whatsapp' | 'zoom' | 'google-meet'
  timezone: string
  slots: string[] // ISO date-times (UTC)
  stones?: string
  message?: string
}

export async function submitViewing(payload: Payload, input: ViewingInput, user: User | null) {
  const { platform, timezone, slots, ...rest } = input
  const doc = await payload.create({
    collection: 'inquiries',
    overrideAccess: true,
    data: {
      type: 'viewing',
      status: 'new',
      subject: `Private viewing${rest.stones ? `: ${rest.stones}` : ''}`,
      ...rest,
      viewing: { platform, timezone, slots: slots.slice(0, 3).map((at) => ({ at })) },
      user: user?.id ?? null,
    },
  })
  const fmt = (iso: string) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Karachi', dateStyle: 'medium', timeStyle: 'short' })
  await notifyTeam(
    payload,
    {
      type: 'team.viewing',
      title: `Private viewing request from ${input.name}`,
      lines: [`${platform} · their time zone: ${timezone}`, `Preferred (Pakistan time): ${slots.map(fmt).join('; ')}`, rest.stones ? `Stones: ${rest.stones}` : ''],
      link: `/admin/collections/inquiries/${doc.id}`,
      linkLabel: 'Open the request',
    },
    { includeStaff: true },
  )
  return doc
}

export type SellOfferInput = {
  name: string
  phone: string
  email?: string
  country?: string
  region?: string
  gemType?: number
  gemOther?: string
  form?: string
  weight?: string
  quantity?: string
  askingPrice?: string
  notes?: string
  videoLink?: string
}

export type PhotoFile = { data: Buffer; mimetype: string; name: string; size: number }
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
export const MAX_PHOTO = 8 * 1024 * 1024

export async function submitSellOffer(payload: Payload, input: SellOfferInput, photos: PhotoFile[], user: User | null) {
  const files = photos.filter((p) => p.size > 0 && p.size <= MAX_PHOTO && PHOTO_TYPES.includes(p.mimetype)).slice(0, 6)
  // Private bucket only; sharp re-encodes each photo, which drops EXIF/GPS
  const photoIds: number[] = []
  for (const [i, f] of files.entries()) {
    const doc = await payload.create({
      collection: 'sell-offer-photos',
      overrideAccess: true,
      data: {},
      file: { ...f, name: `offer-${Date.now()}-${i}.jpg` },
    })
    photoIds.push(doc.id)
  }
  let gemName = input.gemOther ?? ''
  if (input.gemType) {
    const g = await payload.findByID({ collection: 'gem-types', id: input.gemType, depth: 0, overrideAccess: true }).catch(() => null)
    gemName = g?.name ?? gemName
  }
  const summary = [gemName || 'Gemstone', input.form, input.weight, input.country].filter(Boolean).join(' · ').slice(0, 140)
  const doc = await payload.create({
    collection: 'sell-offers',
    overrideAccess: true,
    data: { ...input, gemType: input.gemType ?? null, status: 'new', summary, photos: photoIds, user: user?.id ?? null },
  })
  await audit(payload, undefined, { summary: `Sell-to-BALTORO offer received: ${summary}`, collectionSlug: 'sell-offers', documentId: doc.id, after: 'new' })
  await notifyTeam(payload, {
    type: 'team.sell_offer',
    title: `Stone offered to BALTORO: ${summary}`,
    lines: [`From ${input.name}, ${input.phone}.`, `${files.length} ${files.length === 1 ? 'photo' : 'photos'}.`],
    link: `/admin/collections/sell-offers/${doc.id}`,
    linkLabel: 'Open the offer',
  })
  return doc
}
