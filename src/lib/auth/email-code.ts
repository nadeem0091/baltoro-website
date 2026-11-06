import 'server-only'

import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'

import { createLocalReq, getFieldsToSign, jwtSign, type Payload } from 'payload'
import { addSessionToUser } from 'payload/shared'

import { emailLayout, esc } from '@/lib/email/templates'

/**
 * Sign in with a 6-digit code sent by email (Update 02+03 E5): no password to create or
 * remember, so a buyer can check out with just an email. The code proves the address,
 * so a new account is created already verified, as a buyer only.
 *
 * Safety: only a hash of the code is stored (with the email and the server secret), for
 * 10 minutes and at most 5 tries; a new code replaces the old one; suspended and banned
 * accounts are refused; the session is a normal Payload session (same cookie, same expiry).
 */
export const CODE_MINUTES = 10
export const MAX_TRIES = 5

export class CodeError extends Error {}

const hash = (payload: Payload, email: string, code: string) =>
  createHash('sha256').update(`${email}:${code}:${payload.secret}`).digest('hex')

const same = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/** Makes a new code for this email, replacing any earlier one. Returns it (for the email). */
export async function issueCode(payload: Payload, email: string) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  // This email's earlier code, and anyone's codes that expired more than a day ago
  await payload.delete({
    collection: 'login-codes',
    where: { or: [{ email: { equals: email } }, { expiresAt: { less_than: new Date(Date.now() - 86_400_000).toISOString() } }] },
    overrideAccess: true,
  })
  await payload.create({
    collection: 'login-codes',
    overrideAccess: true,
    data: { email, codeHash: hash(payload, email, code), expiresAt: new Date(Date.now() + CODE_MINUTES * 60_000).toISOString(), attempts: 0 },
  })
  return code
}

/** Makes a code and emails it. */
export async function sendCode(payload: Payload, email: string) {
  const code = await issueCode(payload, email)
  await payload.sendEmail({
    to: email,
    subject: `${code} is your BALTORO sign-in code`,
    html: emailLayout({
      preheader: `Your sign-in code: ${code}. It works for ${CODE_MINUTES} minutes.`,
      title: 'Your sign-in code',
      paragraphs: [
        'Enter this code on BALTORO to sign in:',
        `<span style="font-family:'Courier New',monospace;font-size:30px;letter-spacing:8px;color:#17161A;">${esc(code)}</span>`,
        `It works for ${CODE_MINUTES} minutes. If you are new to BALTORO, this also creates your account.`,
      ],
      note: 'If you did not ask for this code, ignore this email. Nobody can sign in without it.',
    }),
  })
  return code
}

/** Checks the code. On success returns a session token for the account (created if new). */
export async function redeemCode(payload: Payload, input: { email: string; code: string; name?: string }) {
  const { email } = input
  const code = input.code.replace(/\D/g, '')
  const found = await payload.find({
    collection: 'login-codes',
    where: { email: { equals: email } },
    sort: '-createdAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const row = found.docs[0]
  if (!row || new Date(row.expiresAt).getTime() < Date.now()) throw new CodeError('This code has expired. Ask for a new one.')
  if ((row.attempts ?? 0) >= MAX_TRIES) {
    await payload.delete({ collection: 'login-codes', id: row.id, overrideAccess: true })
    throw new CodeError('Too many wrong tries. Ask for a new code.')
  }
  if (code.length !== 6 || !same(row.codeHash, hash(payload, email, code))) {
    await payload.update({ collection: 'login-codes', id: row.id, data: { attempts: (row.attempts ?? 0) + 1 }, overrideAccess: true })
    throw new CodeError('That code is not right. Check the email and try again.')
  }
  await payload.delete({ collection: 'login-codes', id: row.id, overrideAccess: true })

  // The account: an existing one, or a new buyer account (the code proved the address)
  const existing = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })
  let id = existing.docs[0]?.id
  if (!id) {
    const name = (input.name ?? '').trim().slice(0, 120) || email.split('@')[0]
    const created = await payload.create({
      collection: 'users',
      overrideAccess: true,
      disableVerificationEmail: true,
      data: {
        email,
        name,
        password: randomBytes(32).toString('base64url'), // never shown; "Forgot password" can set one later
        roles: ['buyer'],
        accountStatus: 'active',
        _verified: true,
      } as never,
    })
    id = created.id
  } else if (!existing.docs[0]._verified) {
    await payload.update({ collection: 'users', id, data: { _verified: true } as never, overrideAccess: true })
  }

  const req = await createLocalReq({}, payload)
  const user = (await payload.db.findOne({ collection: 'users', where: { id: { equals: id } }, req })) as Record<string, unknown> & { id: number }
  if (!user || user.accountStatus !== 'active') throw new CodeError('This account cannot sign in. Please contact BALTORO.')
  const collectionConfig = payload.collections.users.config
  const { sid } = await addSessionToUser({ collectionConfig, payload, req, user: user as never })
  const fieldsToSign = getFieldsToSign({ collectionConfig, email, user: user as never, ...(sid ? { sid } : {}) })
  const { token, exp } = await jwtSign({ fieldsToSign, secret: payload.secret, tokenExpiration: collectionConfig.auth.tokenExpiration })
  return { token, exp, created: !existing.docs[0] }
}
