'use server'

import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { z } from 'zod'

import { readCart, readQuoteList, writeCart, writeQuoteList } from '@/lib/cart'
import type { FormState } from '@/lib/forms'
import { MarketplaceError, type PrivateFile } from '@/lib/marketplace/sellers'
import { currentUser, rateLimit } from '@/lib/security'
import { submitTradeApplication } from '@/lib/trade/applications'
import { answerQuote, declineQuote, requestQuote, withdrawQuote } from '@/lib/trade/quotes'

const payloadP = () => getPayload({ config: configPromise })

async function signedIn(next: string) {
  const user = await currentUser()
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent(next)}`)
  return { user, payload: await payloadP() }
}

function friendly(e: unknown): string {
  if (e instanceof MarketplaceError) return e.message
  throw e
}

const asFile = async (v: FormDataEntryValue | null): Promise<PrivateFile | null> =>
  v instanceof File && v.size > 0 ? { data: Buffer.from(await v.arrayBuffer()), mimetype: v.type, name: v.name, size: v.size } : null

export async function applyForTrade(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await signedIn('/trade/apply')
  if (!(await rateLimit(payload, `trade-apply:${user.id}`, 5, 24 * 3600))) return { status: 'error', message: 'Too many attempts today. Please try again tomorrow.' }
  const parsed = z
    .object({
      businessName: z.string().trim().min(2, 'Enter your business name.').max(120),
      businessType: z.enum(['jeweler', 'designer', 'dealer', 'cutter', 'manufacturer', 'retailer'], { message: 'Choose your type of business.' }),
      country: z.string().trim().min(2, 'Choose your country.').max(80),
      website: z.string().trim().max(300).optional(),
      monthlyVolume: z.string().trim().max(120).optional(),
      gems: z.array(z.coerce.number().int()).max(20),
      message: z.string().trim().max(2000).optional(),
    })
    .safeParse({
      businessName: form.get('businessName'),
      businessType: form.get('businessType'),
      country: form.get('country'),
      website: form.get('website') || undefined,
      monthlyVolume: form.get('monthlyVolume') || undefined,
      gems: form.getAll('gems'),
      message: form.get('message') || undefined,
    })
  if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
  const documents = (await Promise.all(form.getAll('documents').map(asFile))).filter((f): f is PrivateFile => f !== null)
  try {
    await submitTradeApplication(payload, { user, data: parsed.data, documents })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath('/trade/apply')
  return { status: 'ok', message: 'Thank you. Your application is with BALTORO. We will email you when it is reviewed.' }
}

// ── Quote list ───────────────────────────────────────────────────────

export async function addToQuoteList(form: FormData) {
  const { user, payload } = await signedIn('/trade/catalog')
  const sku = String(form.get('sku') ?? '').slice(0, 40)
  const res = await payload.find({
    collection: 'stones',
    overrideAccess: false,
    user: { ...user, collection: 'users' },
    where: { and: [{ sku: { equals: sku } }, { status: { equals: 'live' } }] },
    limit: 1,
    depth: 0,
    select: { sku: true },
  })
  if (res.docs[0]) await writeQuoteList([...(await readQuoteList()), res.docs[0].id])
  revalidatePath('/trade', 'layout')
  if (form.get('stay') !== '1') redirect('/trade/quote')
}

export async function removeFromQuoteList(form: FormData) {
  const id = Number(form.get('id'))
  await writeQuoteList((await readQuoteList()).filter((x) => x !== id))
  revalidatePath('/trade/quote')
}

export async function sendQuoteRequest(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await signedIn('/trade/quote')
  if (!(await rateLimit(payload, `quote:${user.id}`, 20, 24 * 3600))) return { status: 'error', message: 'Too many requests today. Please try again tomorrow.' }
  const ids = await readQuoteList()
  const items = ids.map((id) => ({ stoneId: id, request: String(form.get(`request-${id}`) ?? '') }))
  try {
    await requestQuote(payload, { user, items, note: String(form.get('note') ?? '') })
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  await writeQuoteList([])
  redirect('/account/quotes?sent=1')
}

// ── Answering and using quotes ───────────────────────────────────────

export async function answerQuoteAction(_: FormState, form: FormData): Promise<FormState> {
  const quoteId = Number(form.get('quoteId'))
  const { user, payload } = await signedIn(`/account/quotes/${quoteId}`)
  const action = String(form.get('action'))
  try {
    if (action === 'decline') await declineQuote(payload, { user, quoteId, reply: String(form.get('reply') ?? '') })
    else {
      const prices: Record<string, string> = {}
      for (const [k, v] of form.entries()) if (k.startsWith('price-')) prices[k.slice(6)] = String(v)
      await answerQuote(payload, { user, quoteId, prices, reply: String(form.get('reply') ?? ''), validDays: Number(form.get('validDays') ?? 7) || 7 })
    }
  } catch (e) {
    return { status: 'error', message: friendly(e) }
  }
  revalidatePath(`/account/quotes/${quoteId}`)
  return { status: 'ok', message: action === 'decline' ? 'Declined. The buyer has been told.' : 'Quote sent. The buyer has been emailed.' }
}

export async function withdrawQuoteAction(form: FormData) {
  const quoteId = Number(form.get('quoteId'))
  const { user, payload } = await signedIn(`/account/quotes/${quoteId}`)
  await withdrawQuote(payload, { user, quoteId }).catch(() => null)
  revalidatePath(`/account/quotes/${quoteId}`)
}

/** Puts the quoted stones in the bag; checkout applies the quoted prices on the server. */
export async function addQuoteToBag(form: FormData) {
  const quoteId = Number(form.get('quoteId'))
  const { user, payload } = await signedIn(`/account/quotes/${quoteId}`)
  const res = await payload.find({
    collection: 'quote-requests',
    overrideAccess: false,
    user: { ...user, collection: 'users' },
    where: { and: [{ id: { equals: quoteId } }, { buyer: { equals: user.id } }, { status: { equals: 'quoted' } }] },
    depth: 0,
    limit: 1,
  })
  const q = res.docs[0]
  if (q) {
    const ids = (q.items ?? []).filter((i) => typeof i.quotedPrice === 'number').map((i) => (typeof i.stone === 'object' ? i.stone.id : i.stone))
    await writeCart([...(await readCart()), ...ids])
  }
  redirect('/cart')
}

// ── New-arrival emails ───────────────────────────────────────────────

export async function setTradeAlerts(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload } = await signedIn('/trade/catalog')
  if (!user.roles?.includes('trade')) return { status: 'error', message: 'For trade buyers only.' }
  const gems = form.getAll('gems').map(Number).filter(Number.isInteger).slice(0, 30)
  await payload.update({ collection: 'users', id: user.id, overrideAccess: true, data: { tradeAlerts: gems } })
  return { status: 'ok', message: gems.length ? 'Saved. We will email you new arrivals in these gems.' : 'Saved. New-arrival emails are off.' }
}
