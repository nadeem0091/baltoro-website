import type { Payload } from 'payload'

import { dealEmail } from '@/lib/email/templates'

type Message = {
  type: string
  title: string
  lines: string[]
  link: string
  linkLabel: string
}

/**
 * One message, two channels: the in-site notification center and email
 * (spec 5). Designed so a WhatsApp channel can be added here later.
 * Email failures never break the deal step that triggered them.
 */
export async function notifyUser(payload: Payload, userId: number, msg: Message) {
  await payload.create({
    collection: 'notifications',
    overrideAccess: true,
    data: { user: userId, type: msg.type, title: msg.title, body: msg.lines.join(' '), link: msg.link },
  })
  try {
    const user = await payload.findByID({ collection: 'users', id: userId, depth: 0, overrideAccess: true })
    if (user?.email) {
      await payload.sendEmail({ to: user.email, subject: msg.title, html: dealEmail(msg) })
    }
  } catch (e) {
    payload.logger.warn(`Email to user ${userId} failed: ${(e as Error).message}`)
  }
}

/** Tell every Owner (and optionally Staff), e.g. "payment proof uploaded". */
export async function notifyTeam(payload: Payload, msg: Message, { includeStaff = false } = {}) {
  const roles = includeStaff ? ['owner', 'staff'] : ['owner']
  const team = await payload.find({
    collection: 'users',
    where: { and: [{ roles: { in: roles } }, { accountStatus: { equals: 'active' } }] },
    depth: 0,
    limit: 20,
    overrideAccess: true,
  })
  for (const u of team.docs) await notifyUser(payload, u.id, msg)
}
