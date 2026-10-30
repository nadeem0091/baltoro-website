import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { CARD_POPULATE } from '@/lib/catalog/queries'
import { STONE_CARD_SELECT, toStoneCardView, type StoneCardView } from '@/lib/views/stone'
import type { Deal, Order, User } from '@/payload-types'

/**
 * Account data, always read AS the signed-in user (overrideAccess: false),
 * so Payload's access rules decide what comes back. Never cached across users.
 */
const p = () => getPayload({ config: configPromise })
const asUser = (user: User) => ({ overrideAccess: false as const, user: { ...user, collection: 'users' as const } })

export async function myOrders(user: User, limit = 50) {
  const payload = await p()
  const res = await payload.find({ collection: 'orders', ...asUser(user), depth: 0, limit, sort: '-createdAt' })
  return res.docs as Order[]
}

export async function myOrder(user: User, orderNumber: string) {
  const payload = await p()
  const res = await payload.find({
    collection: 'orders',
    ...asUser(user),
    where: { orderNumber: { equals: orderNumber } },
    depth: 0,
    limit: 1,
  })
  const order = res.docs[0] as Order | undefined
  if (!order) return null
  const deals = await payload.find({
    collection: 'deals',
    ...asUser(user),
    where: { and: [{ order: { equals: order.id } }, { buyer: { equals: user.id } }] },
    depth: 1,
    limit: 20,
    populate: { 'seller-profiles': { shopName: true, isHouse: true, slug: true }, stones: { slug: true, gemType: true } },
  })
  return { order, deals: deals.docs as Deal[] }
}

export async function myWishlist(user: User): Promise<StoneCardView[]> {
  const ids = (user.wishlist ?? []).map((w) => (typeof w === 'object' ? w.id : w))
  if (!ids.length) return []
  const payload = await p()
  const res = await payload.find({
    collection: 'stones',
    overrideAccess: false,
    where: { and: [{ id: { in: ids } }, { status: { in: ['live', 'reserved', 'sold'] } }] },
    depth: 1,
    limit: 200,
    select: STONE_CARD_SELECT,
    populate: CARD_POPULATE,
  })
  return res.docs.map((d) => toStoneCardView(d as never)).filter((v): v is StoneCardView => v !== null)
}

export async function mySearches(user: User) {
  const payload = await p()
  return (await payload.find({ collection: 'saved-searches', ...asUser(user), depth: 0, limit: 50, sort: '-createdAt' })).docs
}

export async function myNotifications(user: User, limit = 50) {
  const payload = await p()
  const res = await payload.find({ collection: 'notifications', ...asUser(user), depth: 0, limit, sort: '-createdAt' })
  const unread = await payload.count({
    collection: 'notifications',
    ...asUser(user),
    where: { readAt: { exists: false } },
  })
  return { items: res.docs, unread: unread.totalDocs }
}
