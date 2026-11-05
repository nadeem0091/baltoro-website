import 'server-only'

import type { Payload } from 'payload'

import { isSellerUser, isStaffUser } from '@/access'
import type { User } from '@/payload-types'

import { MarketplaceError } from './sellers'

const slugify = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const norm = (s: string) => slugify(s).replace(/-/g, ' ')

/**
 * A seller suggests a type that is not in the tree (Update 02+03 B4). It is created hidden,
 * status "pending", and waits in the Owner's queue to be approved, merged or rejected.
 */
export async function suggestGemType(
  payload: Payload,
  { user, parentId, name }: { user: User; parentId: number; name: string },
): Promise<'created' | 'exists'> {
  if (!isSellerUser(user as never) && !isStaffUser(user as never)) {
    throw new MarketplaceError('Only sellers can suggest a type.')
  }
  const clean = name.trim().replace(/\s+/g, ' ')
  if (clean.length < 2 || clean.length > 60 || !slugify(clean)) throw new MarketplaceError('Enter a name of 2 to 60 characters.')

  const all = await payload.find({
    collection: 'gem-types',
    limit: 5000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
    select: { name: true, slug: true, aliases: true, status: true, color: true },
  })
  const parent = all.docs.find((g) => g.id === parentId)
  if (!parent || parent.status === 'pending') throw new MarketplaceError('Choose a gem first.')
  const needle = norm(clean)
  if (all.docs.some((g) => norm(g.name) === needle || (g.aliases ?? []).some((a) => norm(a) === needle))) return 'exists'

  const slugs = new Set(all.docs.map((g) => g.slug))
  let slug = slugify(clean)
  for (let i = 2; slugs.has(slug); i++) slug = `${slugify(clean)}-${i}`

  await payload.create({
    collection: 'gem-types',
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: {
      name: clean,
      slug,
      level: 'type',
      parent: parentId,
      status: 'pending',
      suggestedBy: user.id,
      color: parent.color,
      order: 500,
    } as never,
  })
  return 'created'
}
