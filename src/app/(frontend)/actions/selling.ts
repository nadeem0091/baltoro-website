'use server'

import configPromise from '@payload-config'
import { getTranslations } from 'next-intl/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { z } from 'zod'

import type { DealAction } from '@/domain/deal'
import { parseMajorInput } from '@/domain/money'
import { act, DealError } from '@/lib/commerce/deal-service'
import { replyToReview, respondToOffer } from '@/lib/marketplace/conversations'
import { suggestGemType } from '@/lib/marketplace/gem-suggestions'
import { suggestOrigin } from '@/lib/marketplace/origin-suggestions'
import { duplicateListing, listingSchema, payoutPreview, saveListing, setListingStatus, type ListingInput } from '@/lib/marketplace/listings'
import { changePayoutMethod, MarketplaceError, submitApplication, updateStorefront, type PrivateFile } from '@/lib/marketplace/sellers'
import type { FormState } from '@/lib/forms'
import { currentUser, rateLimit } from '@/lib/security'

const payloadP = () => getPayload({ config: configPromise })

async function seller() {
  const user = await currentUser()
  if (!user) redirect('/account/sign-in?next=/account/selling')
  return { user, payload: await payloadP() }
}

/** Errors we can show to the person; anything else is logged by Next and shown as a generic message. */
function friendly(e: unknown): string {
  if (e instanceof MarketplaceError || e instanceof DealError) return e.message
  if (e instanceof z.ZodError) return e.issues[0]?.message ?? 'Please check the form.'
  throw e
}

const asFile = async (v: FormDataEntryValue | null): Promise<PrivateFile | null> =>
  v instanceof File && v.size > 0 ? { data: Buffer.from(await v.arrayBuffer()), mimetype: v.type, name: v.name, size: v.size } : null

const payoutSchema = z.object({
  type: z.enum(['iban', 'jazzcash', 'easypaisa', 'payoneer', 'wire'], { message: 'Choose how you want to be paid.' }),
  accountName: z.string().trim().min(2, 'Enter the name on the account.').max(120),
  details: z.string().trim().min(5, 'Enter the account details.').max(1000),
})

// ── Applying ─────────────────────────────────────────────────────────

export async function applyToSell(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await seller()
  if (!(await rateLimit(payload, `apply:${user.id}`, 5, 24 * 3600))) return { status: 'error', message: 'Too many attempts today. Please try again tomorrow.' }
  const parsed = z
    .object({
      shopName: z.string().trim().min(2, 'Enter a shop name.').max(80),
      about: z.string().trim().min(30, 'Tell buyers a little about you (at least a few sentences).').max(4000),
      city: z.string().trim().min(2, 'Enter your city.').max(80),
      country: z.string().trim().min(2, 'Enter your country.').max(80),
      phone: z.string().trim().min(7, 'Enter your phone or WhatsApp number.').max(40),
      sellerType: z.enum(['miner', 'dealer', 'cutter', 'collector', 'company'], { message: 'Choose what kind of seller you are.' }),
      specialties: z.array(z.coerce.number().int()).max(12),
      agreement: z.literal('on', { message: 'Please accept the Seller Agreement and fees.' }),
    })
    .safeParse({
      shopName: form.get('shopName'),
      about: form.get('about'),
      city: form.get('city'),
      country: form.get('country'),
      phone: form.get('phone'),
      sellerType: form.get('sellerType'),
      specialties: form.getAll('specialties'),
      agreement: form.get('agreement'),
    })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  const pm = payoutSchema.safeParse({ type: form.get('payoutType'), accountName: form.get('accountName'), details: form.get('payoutDetails') })
  if (!pm.success) return { status: 'error', message: pm.error.issues[0].message }
  const idDocument = await asFile(form.get('idDocument'))
  const selfie = await asFile(form.get('selfie'))
  if (!idDocument) return { status: 'error', message: 'Please add a photo of your CNIC or passport.' }
  if (!selfie) return { status: 'error', message: 'Please add a selfie holding your CNIC or passport.' }
  const business = (await Promise.all(form.getAll('business').map(asFile))).filter((f): f is PrivateFile => f !== null)
  try {
    await submitApplication(payload, { user, data: parsed.data, idDocument, selfie, business, payoutMethod: pm.data })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/account/selling/apply')
  return { status: 'ok', message: 'Thank you. Your application is with BALTORO. We will email you when it is reviewed.' }
}

// ── Listings ─────────────────────────────────────────────────────────

export type ListingResult = { ok: true; id: number; status: string } | { ok: false; error: string }

export async function saveListingAction(input: ListingInput, stoneId: number | null, submit: boolean): Promise<ListingResult> {
  const { user, payload } = await seller()
  if (!(await rateLimit(payload, `listing:${user.id}`, 120, 3600))) return { ok: false, error: 'Too many changes. Please wait a few minutes.' }
  try {
    const stone = await saveListing(payload, { user, input: listingSchema.parse(input), stoneId: stoneId ?? undefined, submit })
    revalidatePath('/account/selling/listings')
    return { ok: true, id: stone.id, status: stone.status }
  } catch (e) {
    return { ok: false, error: friendly(e) }
  }
}

/** "You'll receive $X after BALTORO's commission" (computed on the server). */
/** "Not listed? Suggest a type": goes to the Owner's queue, hidden until approved (Update 02+03 B4). */
export async function suggestGemTypeAction(parentId: number, name: string): Promise<{ ok: boolean; message: string }> {
  const { user, payload } = await seller()
  const t = await getTranslations('selling.wizard.gemPicker')
  if (!(await rateLimit(payload, `gem-suggest:${user.id}`, 10, 86400))) return { ok: false, message: t('tooMany') }
  try {
    const result = await suggestGemType(payload, { user, parentId, name })
    return { ok: true, message: result === 'exists' ? t('exists') : t('sent') }
  } catch (e) {
    return { ok: false, message: friendly(e) }
  }
}

const originInput = z.object({
  name: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(60),
  region: z.string().trim().max(80).optional(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
})

/** "Not in the list? Add a place": hidden until the Owner approves it (Update 02+03 D). */
export async function addOriginAction(input: unknown): Promise<{ ok: boolean; message: string; id?: number; label?: string }> {
  const { user, payload } = await seller()
  const t = await getTranslations('selling.wizard.originPicker')
  const parsed = originInput.safeParse(input)
  if (!parsed.success) return { ok: false, message: t('invalid') }
  if (!(await rateLimit(payload, `origin-suggest:${user.id}`, 10, 86400))) return { ok: false, message: t('tooMany') }
  try {
    const r = await suggestOrigin(payload, { user, ...parsed.data })
    return { ok: true, id: r.id, label: r.label, message: r.result === 'exists' ? t('exists') : t('sent') }
  } catch (e) {
    return { ok: false, message: friendly(e) }
  }
}

export async function payoutPreviewAction(form: string, price: string, pricingUnit: string, carats?: number, grams?: number) {
  const { user, payload } = await seller()
  const unit = parseMajorInput(price)
  if (unit === null || unit <= 0) return null
  const total =
    pricingUnit === 'carat' ? (carats ? Math.round(unit * carats) : null) : pricingUnit === 'gram' ? (grams ? Math.round(unit * grams) : null) : pricingUnit === 'kg' ? (grams ? Math.round((unit * grams) / 1000) : null) : unit
  if (total === null) return null
  try {
    return { total, ...(await payoutPreview(payload, user, form, total)) }
  } catch {
    return null
  }
}

export async function listingStatusAction(stoneId: number, to: 'paused' | 'live' | 'sold'): Promise<FormState> {
  const { user, payload } = await seller()
  try {
    await setListingStatus(payload, { user, stoneId, to })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/account/selling/listings')
  return { status: 'ok', message: '' }
}

export async function duplicateListingAction(stoneId: number) {
  const { user, payload } = await seller()
  const copy = await duplicateListing(payload, { user, stoneId })
  redirect(`/account/selling/listings/${copy.id}`)
}

// ── Offers, deals, reviews ───────────────────────────────────────────

export async function respondOfferAction(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await seller()
  const action = String(form.get('action'))
  if (!['accept', 'decline', 'counter'].includes(action)) return { status: 'error', message: 'Unknown action.' }
  try {
    await respondToOffer(payload, { user, offerId: Number(form.get('offerId')), action: action as 'accept', counter: String(form.get('counter') ?? '') })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/account/selling/offers')
  return { status: 'ok', message: action === 'accept' ? 'Accepted. The buyer has been told.' : action === 'decline' ? 'Declined.' : 'Counter-offer sent.' }
}

const SELLER_ACTIONS: DealAction[] = ['ship_to_baltoro', 'ship_to_buyer']

export async function sellerDealAction(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await seller()
  const action = String(form.get('action')) as DealAction
  if (!SELLER_ACTIONS.includes(action)) return { status: 'error', message: 'Unknown action.' }
  const s = (k: string, n: number) => String(form.get(k) ?? '').trim().slice(0, n) || undefined
  const tracking = { carrier: s('carrier', 80), number: s('trackingNumber', 80), url: s('trackingUrl', 300) }
  if (!tracking.carrier || !tracking.number) return { status: 'error', message: 'Enter the courier and tracking number.' }
  if (tracking.url && !/^https:\/\//.test(tracking.url)) return { status: 'error', message: 'The tracking link must start with https://' }
  try {
    await act(payload, { dealId: Number(form.get('dealId')), action, who: user, input: { tracking } })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/account/selling/deals')
  return { status: 'ok', message: 'Marked as shipped. BALTORO and the buyer have been told.' }
}

export async function replyReviewAction(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await seller()
  const reply = String(form.get('reply') ?? '').trim()
  if (reply.length < 2) return { status: 'error', message: 'Write your reply first.' }
  try {
    await replyToReview(payload, { user, reviewId: Number(form.get('reviewId')), reply })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/account/selling/reviews')
  return { status: 'ok', message: 'Reply posted.' }
}

// ── Shop ─────────────────────────────────────────────────────────────

export async function storefrontAction(input: { tagline: string; about: string; specialties: number[]; logo: number | null; banner: number | null }): Promise<FormState> {
  const { user, payload } = await seller()
  try {
    await updateStorefront(payload, { user, ...input })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/account/selling/storefront')
  revalidatePath('/sellers', 'layout')
  return { status: 'ok', message: 'Saved. Your storefront is updated.' }
}

export async function payoutMethodAction(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await seller()
  if (!(await rateLimit(payload, `payout-method:${user.id}`, 5, 24 * 3600))) return { status: 'error', message: 'Too many changes today.' }
  const pm = payoutSchema.safeParse({ type: form.get('payoutType'), accountName: form.get('accountName'), details: form.get('payoutDetails') })
  if (!pm.success) return { status: 'error', message: pm.error.issues[0].message }
  try {
    await changePayoutMethod(payload, { user, method: pm.data })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/account/selling/payout')
  return { status: 'ok', message: 'Saved. BALTORO will confirm the change with you before the next payout.' }
}
