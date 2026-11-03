import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

/**
 * All access rules live here (CLAUDE.md → Security rules).
 * Roles: owner (everything), staff (stones, moderation, messages), buyer
 * (everyone), seller (after approval), trade (after approval).
 */

export const ROLES = ['owner', 'staff', 'buyer', 'seller', 'trade'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = PayloadRequest['user'] | null | undefined

export function hasRole(user: MaybeUser, ...roles: Role[]): boolean {
  if (!user || user.collection !== 'users') return false
  const userRoles = (user.roles ?? []) as Role[]
  return userRoles.some((r) => roles.includes(r))
}

/** Suspended or banned accounts lose every non-public permission. */
export function isActive(user: MaybeUser): boolean {
  if (!user || user.collection !== 'users') return false
  return !user.accountStatus || user.accountStatus === 'active'
}

export const isOwnerUser = (user: MaybeUser) => isActive(user) && hasRole(user, 'owner')
export const isStaffUser = (user: MaybeUser) => isActive(user) && hasRole(user, 'owner', 'staff')
export const isSellerUser = (user: MaybeUser) => isActive(user) && hasRole(user, 'seller')
export const isTradeUser = (user: MaybeUser) => isActive(user) && hasRole(user, 'trade')

// ── Collection access ────────────────────────────────────────────────

export const anyone: Access = () => true
export const nobody: Access = () => false
export const ownerOnly: Access = ({ req: { user } }) => isOwnerUser(user)
export const staffOnly: Access = ({ req: { user } }) => isStaffUser(user)

/** Staff see everything; everyone else only documents not waiting for approval (gem types). */
export const approvedOrStaff: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  return { status: { not_equals: 'pending' } }
}

/** Staff see drafts; everyone else only published documents (pages, posts). */
export const staffOrPublished: Access = ({ req: { user } }) => {
  if (isStaffUser(user)) return true
  return { _status: { equals: 'published' } }
}

/** Staff see everything; a signed-in user sees documents where `field` is them. */
export const staffOrSelf =
  (field = 'id'): Access =>
  ({ req: { user } }) => {
    if (isStaffUser(user)) return true
    if (!user || user.collection !== 'users' || !isActive(user)) return false
    return { [field]: { equals: user.id } } as Where
  }

// ── Field access ─────────────────────────────────────────────────────

export const ownerField: FieldAccess = ({ req: { user } }) => isOwnerUser(user)
export const staffField: FieldAccess = ({ req: { user } }) => isStaffUser(user)

/** Readable by staff and by the user the document belongs to (via `field`). */
export const staffOrDocUserField =
  (field: string): FieldAccess =>
  ({ req: { user }, doc }) => {
    if (isStaffUser(user)) return true
    if (!user || !doc) return false
    const owner = (doc as Record<string, unknown>)[field]
    const ownerId = owner && typeof owner === 'object' ? (owner as { id: unknown }).id : owner
    return ownerId === user.id
  }
