import type { Payload } from 'payload'

import { audit } from '@/lib/audit'
import { notifyTeam, notifyUser } from '@/lib/commerce/notify'
import { DOC_TYPES, MarketplaceError, MAX_DOC, type PrivateFile } from '@/lib/marketplace/sellers'
import type { User } from '@/payload-types'

export type TradeApplicationInput = {
  businessName: string
  businessType: string
  country: string
  website?: string
  monthlyVolume?: string
  gems: number[]
  message?: string
}

/** A buyer applies for trade (wholesale) access (spec 10). */
export async function submitTradeApplication(
  payload: Payload,
  { user, data, documents = [] }: { user: User; data: TradeApplicationInput; documents?: PrivateFile[] },
) {
  if (!user._verified) throw new MarketplaceError('Please confirm your email address first.')
  if (user.roles?.includes('trade')) throw new MarketplaceError('You already have trade access.')
  const open = await payload.find({
    collection: 'trade-applications',
    where: { and: [{ user: { equals: user.id } }, { status: { in: ['submitted', 'more_info'] } }] },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const previous = open.docs[0]
  if (previous?.status === 'submitted') throw new MarketplaceError('Your application is already with us. We will email you.')
  for (const f of documents) {
    if (f.size > MAX_DOC) throw new MarketplaceError('A document is over 10 MB. Please send a smaller file.')
    if (!DOC_TYPES.includes(f.mimetype)) throw new MarketplaceError('Use a JPG, PNG or HEIC photo, or a PDF.')
  }
  // Private bucket only; images are re-encoded on upload (no EXIF/GPS)
  const docIds: number[] = []
  for (const f of documents.slice(0, 3)) {
    const doc = await payload.create({
      collection: 'id-documents',
      overrideAccess: true,
      data: { purpose: 'trade', uploadedBy: user.id },
      file: { ...f, name: `trade-u${user.id}-${Date.now()}.${f.mimetype === 'application/pdf' ? 'pdf' : 'jpg'}` },
    })
    docIds.push(doc.id)
  }
  const fields = {
    businessName: data.businessName,
    businessType: data.businessType as 'jeweler',
    country: data.country,
    website: data.website || null,
    monthlyVolume: data.monthlyVolume || null,
    gems: data.gems.slice(0, 20),
    message: data.message || null,
    documents: docIds,
    status: 'submitted' as const,
  }
  const app = previous
    ? await payload.update({ collection: 'trade-applications', id: previous.id, overrideAccess: true, data: fields })
    : await payload.create({ collection: 'trade-applications', overrideAccess: true, data: { ...fields, user: user.id } })
  await audit(payload, undefined, {
    summary: `Trade application ${previous ? 'resubmitted' : 'submitted'}: ${data.businessName}`,
    collectionSlug: 'trade-applications',
    documentId: app.id,
    field: 'status',
    after: 'submitted',
    actorLabel: `user ${user.id}`,
  })
  await notifyTeam(payload, {
    type: 'team.trade_application',
    title: `New trade application: ${data.businessName}`,
    lines: ['Please check it and decide.'],
    link: `/admin/collections/trade-applications/${app.id}`,
    linkLabel: 'Open the application',
  })
  return app
}

/** The Owner approves (with a tier), rejects, or asks for more information. */
export async function decideTradeApplication(
  payload: Payload,
  {
    applicationId,
    decision,
    owner,
    tierId,
    note,
  }: { applicationId: number; decision: 'approve' | 'reject' | 'more_info'; owner: User; tierId?: number; note?: string },
) {
  if (!owner.roles?.includes('owner')) throw new MarketplaceError('Only the Owner can decide trade applications.')
  const app = await payload.findByID({ collection: 'trade-applications', id: applicationId, depth: 0, overrideAccess: true })
  if (app.status === 'approved') throw new MarketplaceError('This application is already approved.')
  if (decision !== 'approve' && !note?.trim()) throw new MarketplaceError('Please write a short note for the applicant.')
  const userId = typeof app.user === 'object' ? app.user.id : app.user
  let tierName = ''
  if (decision === 'approve') {
    if (!tierId) throw new MarketplaceError('Choose a trade tier.')
    const tier = await payload.findByID({ collection: 'trade-tiers', id: tierId, depth: 0, overrideAccess: true })
    tierName = tier.name
    const user = await payload.findByID({ collection: 'users', id: userId, depth: 0, overrideAccess: true })
    await payload.update({
      collection: 'users',
      id: userId,
      overrideAccess: true,
      data: {
        roles: [...new Set([...(user.roles ?? []), 'trade' as const])],
        tradeTier: tier.id,
        tradeAlerts: (app.gems ?? []).map((g) => (typeof g === 'object' ? g.id : g)),
      },
    })
  }
  await payload.update({
    collection: 'trade-applications',
    id: app.id,
    overrideAccess: true,
    data: {
      status: decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'more_info',
      tier: decision === 'approve' ? tierId : undefined,
      decisionNote: note?.trim() || null,
      decidedAt: new Date().toISOString(),
    },
  })
  await audit(payload, undefined, {
    summary: `Trade application "${app.businessName}": ${decision}${tierName ? ` (${tierName})` : ''}`,
    collectionSlug: 'trade-applications',
    documentId: app.id,
    field: 'status',
    before: app.status,
    after: decision,
    actorLabel: `owner (user ${owner.id})`,
  })
  const message = {
    approve: {
      title: 'Welcome to BALTORO Trade',
      lines: [
        `Your trade account is open (${tierName}).`,
        'You now see trade prices and trade-only stones, can download price lists, and can request quotes. We will email you new arrivals in the gems you chose.',
      ],
      link: '/trade/catalog',
      linkLabel: 'Open the trade catalog',
    },
    reject: { title: 'Your trade application', lines: [note ?? ''], link: '/trade', linkLabel: 'About BALTORO Trade' },
    more_info: {
      title: 'We need a little more information',
      lines: [note ?? '', 'Please send your application again from the trade page.'],
      link: '/trade/apply',
      linkLabel: 'Update your application',
    },
  }[decision]
  await notifyUser(payload, userId, { type: `trade.application.${decision}`, ...message })
}
