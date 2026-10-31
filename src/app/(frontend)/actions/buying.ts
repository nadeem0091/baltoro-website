'use server'

import configPromise from '@payload-config'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { checkout } from '@/lib/commerce/checkout'
import { actOnOrder, act, DealError } from '@/lib/commerce/deal-service'
import { currentUser, rateLimit } from '@/lib/security'

import { readCart, writeCart } from '@/lib/cart'
import { addressSchema, type FormState } from '@/lib/forms'

const payloadP = () => getPayload({ config: configPromise })

export async function addToCart(form: FormData) {
  const sku = String(form.get('sku') ?? '')
  const [payload, user] = await Promise.all([payloadP(), currentUser()])
  // As the visitor: trade-only stones can be added only by trade buyers
  const res = await payload.find({
    collection: 'stones',
    where: { and: [{ sku: { equals: sku } }, { status: { equals: 'live' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: false,
    ...(user ? { user: { ...user, collection: 'users' as const } } : {}),
  })
  if (res.docs[0]) await writeCart([...(await readCart()), res.docs[0].id])
  redirect('/cart')
}

export async function removeFromCart(form: FormData) {
  const id = Number(form.get('id'))
  await writeCart((await readCart()).filter((x) => x !== id))
  revalidatePath('/cart')
}

export async function placeOrder(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser()
  if (!user) redirect('/account/sign-in?next=/cart')
  const payload = await payloadP()
  if (!(await rateLimit(payload, `checkout:${user.id}`, 10, 3600)))
    return { status: 'error', message: 'Too many attempts. Please wait a little and try again.' }

  let address
  const saved = String(form.get('savedAddress') ?? '')
  if (saved && saved !== 'new') {
    const a = (user.addresses ?? []).find((x) => x.id === saved)
    if (!a) return { status: 'error', message: 'Choose a delivery address.' }
    address = { name: a.name, line1: a.line1, line2: a.line2 ?? undefined, city: a.city, region: a.region ?? undefined, postalCode: a.postalCode ?? undefined, country: a.country, phone: a.phone }
  } else {
    const parsed = addressSchema.safeParse(Object.fromEntries(form))
    if (!parsed.success) return { status: 'error', message: parsed.error.issues[0].message }
    address = parsed.data
    if (form.get('remember') === 'on') {
      await payload.update({
        collection: 'users',
        id: user.id,
        data: { addresses: [...(user.addresses ?? []), { ...parsed.data, isDefault: !(user.addresses ?? []).length }].slice(0, 10) },
        overrideAccess: false,
        user,
      })
    }
  }
  if (form.get('agree') !== 'on') return { status: 'error', message: 'Please accept the Secure Deal terms.' }

  let orderNumber: string
  try {
    const orders = await checkout(payload, { user, stoneIds: await readCart(), address })
    orderNumber = orders[0].orderNumber!
  } catch (e) {
    if (e instanceof DealError) return { status: 'error', message: e.message }
    throw e
  }
  await writeCart([])
  redirect(`/account/orders/${orderNumber}?placed=1`)
}

async function ownOrder(orderNumber: string) {
  const user = await currentUser()
  if (!user) redirect(`/account/sign-in?next=/account/orders/${encodeURIComponent(orderNumber)}`)
  const payload = await payloadP()
  // overrideAccess: false: a buyer can only ever find their own order
  const res = await payload.find({
    collection: 'orders',
    where: { orderNumber: { equals: orderNumber } },
    limit: 1,
    depth: 0,
    overrideAccess: false,
    user,
  })
  const order = res.docs[0]
  if (!order) redirect('/account/orders')
  return { user, payload, order }
}

const MAX_PROOF = 10 * 1024 * 1024
const PROOF_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf']

export async function uploadPaymentProof(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload, order } = await ownOrder(String(form.get('orderNumber') ?? ''))
  if (order.status !== 'awaiting_payment') return { status: 'error', message: 'This order is not waiting for payment.' }
  if (!(await rateLimit(payload, `proof:${user.id}`, 10, 3600)))
    return { status: 'error', message: 'Too many uploads. Please try again in an hour.' }
  const reference = String(form.get('reference') ?? '').trim().slice(0, 120)
  const file = form.get('proof')
  if (!(file instanceof File) || file.size === 0) return { status: 'error', message: 'Attach a photo or PDF of your payment receipt.' }
  if (file.size > MAX_PROOF) return { status: 'error', message: 'That file is over 10 MB. Please send a smaller photo or PDF.' }
  if (!PROOF_TYPES.includes(file.type)) return { status: 'error', message: 'Use a JPG, PNG, HEIC photo or a PDF.' }

  const proof = await payload.create({
    collection: 'payment-proofs',
    overrideAccess: true,
    data: { order: order.id, uploadedBy: user.id, note: reference || null },
    file: {
      data: Buffer.from(await file.arrayBuffer()),
      mimetype: file.type,
      name: `proof-${order.orderNumber}-${Date.now()}.${file.type === 'application/pdf' ? 'pdf' : 'jpg'}`,
      size: file.size,
    },
  })
  const proofs = (order.payment?.proofs ?? []).map((p) => (typeof p === 'object' ? p.id : p))
  await payload.update({
    collection: 'orders',
    id: order.id,
    data: { payment: { ...order.payment, reference: reference || order.payment?.reference, proofs: [...proofs, proof.id] } },
    overrideAccess: true,
  })
  try {
    await actOnOrder(payload, { orderId: order.id, action: 'submit_payment_proof', who: user, input: { reference } })
  } catch (e) {
    if (e instanceof DealError) return { status: 'error', message: e.message }
    throw e
  }
  revalidatePath(`/account/orders/${order.orderNumber}`)
  return { status: 'ok', message: 'Thank you. We will confirm as soon as the payment arrives.' }
}

export async function buyerDealAction(_: FormState, form: FormData): Promise<FormState> {
  const { user, payload, order } = await ownOrder(String(form.get('orderNumber') ?? ''))
  const action = String(form.get('action'))
  const dealId = Number(form.get('dealId'))
  const note = String(form.get('note') ?? '').trim()
  if (!['accept', 'report_problem', 'cancel'].includes(action)) return { status: 'error', message: 'Unknown action.' }
  try {
    if (action === 'cancel') await actOnOrder(payload, { orderId: order.id, action: 'cancel', who: user })
    else {
      // The deal must belong to this buyer's order: checked here and again by the state machine
      const deal = await payload.findByID({ collection: 'deals', id: dealId, depth: 0, overrideAccess: false, user })
      if (!deal || (typeof deal.order === 'object' ? deal.order.id : deal.order) !== order.id)
        return { status: 'error', message: 'Deal not found.' }
      await act(payload, { dealId, action: action as 'accept' | 'report_problem', who: user, input: { note } })
    }
  } catch (e) {
    if (e instanceof DealError) return { status: 'error', message: e.message }
    throw e
  }
  revalidatePath(`/account/orders/${order.orderNumber}`)
  return {
    status: 'ok',
    message:
      action === 'accept'
        ? 'Thank you. The deal is complete.'
        : action === 'cancel'
          ? 'Your order is cancelled and the stones are released.'
          : 'Thank you. We will be in touch within one working day.',
  }
}
