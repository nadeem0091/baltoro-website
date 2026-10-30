'use server'

import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { z } from 'zod'

import { DealError } from '@/lib/commerce/deal-service'
import { buyerOfferAction, fileReport, leaveReview, makeOffer, markThreadRead, openThread, sendMessage } from '@/lib/marketplace/conversations'
import { MarketplaceError } from '@/lib/marketplace/sellers'
import { threadFor, threadMessages, type MessageView } from '@/lib/marketplace/views'
import type { FormState } from '@/lib/forms'
import { currentUser, rateLimit } from '@/lib/security'

const payloadP = () => getPayload({ config: configPromise })

async function signedIn(next: string) {
  const user = await currentUser()
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent(next)}`)
  return { user, payload: await payloadP() }
}

function friendly(e: unknown): string {
  if (e instanceof MarketplaceError || e instanceof DealError) return e.message
  throw e
}

// ── Messages ─────────────────────────────────────────────────────────

export async function startConversation(_: FormState, form: FormData): Promise<FormState> {
  const sku = String(form.get('sku') ?? '').slice(0, 40)
  const { user, payload } = await signedIn(`/account/messages/new?stone=${sku}`)
  if (!(await rateLimit(payload, `msg:${user.id}`, 60, 3600))) return { status: 'error', message: 'You are sending messages very fast. Please wait a little.' }
  const body = String(form.get('body') ?? '')
  let threadId: number
  try {
    const thread = await openThread(payload, { buyer: user, stoneSku: sku })
    await sendMessage(payload, { user, threadId: thread.id, body })
    threadId = thread.id
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  redirect(`/account/messages/${threadId}`)
}

export async function sendMessageAction(threadId: number, body: string, attachments: number[] = []): Promise<{ ok: boolean; error?: string; masked?: boolean }> {
  const { user, payload } = await signedIn(`/account/messages/${threadId}`)
  if (!(await rateLimit(payload, `msg:${user.id}`, 60, 3600))) return { ok: false, error: 'You are sending messages very fast. Please wait a little.' }
  try {
    const r = await sendMessage(payload, { user, threadId, body, attachments: attachments.slice(0, 6) })
    return { ok: true, masked: r.masked }
  } catch (e) {
    return { ok: false, error: friendly(e) }
  }
}

/** Polled by the open conversation every few seconds. Only participants (or staff) get anything back. */
export async function pollMessages(threadId: number): Promise<MessageView[] | null> {
  const user = await currentUser()
  if (!user) return null
  const payload = await payloadP()
  const msgs = await threadMessages(payload, user, threadId)
  if (msgs) await markThreadRead(payload, { user, threadId })
  return msgs
}

// ── Offers ───────────────────────────────────────────────────────────

export async function makeOfferAction(_: FormState, form: FormData): Promise<FormState> {
  const sku = String(form.get('sku') ?? '').slice(0, 40)
  const { user, payload } = await signedIn(`/account/offers/new?stone=${sku}`)
  if (!(await rateLimit(payload, `offer:${user.id}`, 20, 24 * 3600))) return { status: 'error', message: 'Too many offers today. Please try again tomorrow.' }
  try {
    const offer = await makeOffer(payload, {
      buyer: user,
      stoneSku: sku,
      amount: String(form.get('amount') ?? ''),
      days: Number(form.get('days') ?? 3) || 3,
      message: String(form.get('message') ?? ''),
    })
    revalidatePath('/account/offers')
    if (offer.status === 'declined')
      return { status: 'error', message: 'This offer is below what the seller can accept. You are welcome to offer more.' }
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  redirect('/account/offers?sent=1')
}

export async function buyerOfferFormAction(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await signedIn('/account/offers')
  const action = String(form.get('action'))
  if (action !== 'accept_counter' && action !== 'withdraw') return { status: 'error', message: 'Unknown action.' }
  try {
    await buyerOfferAction(payload, { user, offerId: Number(form.get('offerId')), action })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/account/offers')
  return { status: 'ok', message: action === 'withdraw' ? 'Offer withdrawn.' : 'Accepted. You can now buy at this price.' }
}

// ── Reviews & reports ────────────────────────────────────────────────

const star = z.coerce.number().int().min(1, 'Choose 1 to 5 stars.').max(5)

export async function leaveReviewAction(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await signedIn('/account/orders')
  const parsed = z
    .object({
      dealId: z.coerce.number().int(),
      rating: star,
      accuracy: star.optional(),
      communication: star.optional(),
      shipping: star.optional(),
      comment: z.string().max(2000).optional(),
    })
    .safeParse({
      dealId: form.get('dealId'),
      rating: form.get('rating'),
      accuracy: form.get('accuracy') || undefined,
      communication: form.get('communication') || undefined,
      shipping: form.get('shipping') || undefined,
      comment: form.get('comment') || undefined,
    })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  try {
    await leaveReview(payload, { user, ...parsed.data })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/account', 'layout')
  return { status: 'ok', message: 'Thank you for your review.' }
}

const REASONS = ['misdescribed', 'treatment', 'imitation', 'prohibited', 'fraud', 'outside', 'abuse', 'other'] as const

export async function reportAction(_: FormState, form: FormData): Promise<FormState> {
  const back = String(form.get('back') ?? '/')
  const { user, payload } = await signedIn(back.startsWith('/') && !back.startsWith('//') ? back : '/')
  if (!(await rateLimit(payload, `report:${user.id}`, 10, 24 * 3600))) return { status: 'error', message: 'Too many reports today. Please contact us directly.' }
  const parsed = z
    .object({
      kind: z.enum(['stone', 'thread', 'seller']),
      target: z.string().trim().min(1).max(80),
      reason: z.enum(REASONS, { message: 'Choose a reason.' }),
      details: z.string().trim().max(4000).optional(),
    })
    .safeParse({ kind: form.get('kind'), target: form.get('target'), reason: form.get('reason'), details: form.get('details') || undefined })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  const target = await reportTarget(payload, user, parsed.data.kind, parsed.data.target)
  if (!target) return { status: 'error', message: 'We could not find what you are reporting. Please contact us directly.' }
  await fileReport(payload, { user, ...target, reason: parsed.data.reason, details: parsed.data.details })
  return { status: 'ok', message: 'Thank you. BALTORO will look into it. We may contact you for details.' }
}

/**
 * What is being reported, found on the server from what the person can see:
 * a public stone (by SKU), a public shop (by slug), or the other side of
 * one of their own conversations.
 */
async function reportTarget(
  payload: Awaited<ReturnType<typeof payloadP>>,
  user: NonNullable<Awaited<ReturnType<typeof currentUser>>>,
  kind: 'stone' | 'thread' | 'seller',
  target: string,
): Promise<{ targetType: 'stone' | 'user' | 'seller'; targetId: number } | null> {
  if (kind === 'stone') {
    const r = await payload.find({ collection: 'stones', overrideAccess: false, where: { sku: { equals: target } }, limit: 1, depth: 0, select: { sku: true } })
    return r.docs[0] ? { targetType: 'stone', targetId: r.docs[0].id } : null
  }
  if (kind === 'seller') {
    const r = await payload.find({ collection: 'seller-profiles', overrideAccess: false, where: { slug: { equals: target } }, limit: 1, depth: 0, select: { slug: true } })
    return r.docs[0] ? { targetType: 'seller', targetId: r.docs[0].id } : null
  }
  const thread = await threadFor(payload, user, Number(target))
  if (!thread) return null
  const raw = await payload.findByID({ collection: 'threads', id: thread.id, depth: 0, overrideAccess: true })
  const id = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number))
  return thread.role === 'buyer' ? { targetType: 'seller', targetId: id(raw.seller) } : { targetType: 'user', targetId: id(raw.buyer) }
}
