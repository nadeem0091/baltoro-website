import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { issueCode, MAX_TRIES, redeemCode } from '@/lib/auth/email-code'
import type { User } from '@/payload-types'

import { cleanupTestAccounts } from './cleanup'

/**
 * Sign in with an email code (Update 02+03 E5). Uses only its own addresses
 * (test-code-…@baltoro.test) and deletes them and their codes afterwards. No email is sent.
 */

let payload: Payload
const NEW = 'test-code-new@baltoro.test'
const SUSPENDED = 'test-code-suspended@baltoro.test'

const clean = async () => {
  await payload.delete({ collection: 'login-codes', where: { email: { like: 'test-code-' } }, overrideAccess: true })
  await cleanupTestAccounts(payload, 'test-code-')
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await clean()
})
afterAll(async () => {
  await clean()
})

describe('email code sign-in', () => {
  it('stores only a hash, and nobody can read the codes through the API', async () => {
    const code = await issueCode(payload, NEW)
    const row = (await payload.find({ collection: 'login-codes', where: { email: { equals: NEW } }, overrideAccess: true })).docs[0]
    expect(row.codeHash).not.toContain(code)
    expect(row.codeHash).toMatch(/^[a-f0-9]{64}$/)
    await expect(payload.find({ collection: 'login-codes', overrideAccess: false })).rejects.toThrow()
  })

  it('refuses a wrong code, then locks after too many tries', async () => {
    const code = await issueCode(payload, NEW)
    const wrong = code === '000000' ? '111111' : '000000'
    for (let i = 0; i < MAX_TRIES; i++) await expect(redeemCode(payload, { email: NEW, code: wrong })).rejects.toThrow(/not right/)
    await expect(redeemCode(payload, { email: NEW, code })).rejects.toThrow(/Too many/)
  })

  it('creates a verified buyer account with the right code, and the code works only once', async () => {
    const code = await issueCode(payload, NEW)
    const result = await redeemCode(payload, { email: NEW, code, name: 'Test Code Buyer' })
    expect(result.token).toBeTruthy()
    expect(result.created).toBe(true)
    const user = (await payload.find({ collection: 'users', where: { email: { equals: NEW } }, overrideAccess: true })).docs[0] as User
    expect(user).toMatchObject({ name: 'Test Code Buyer', roles: ['buyer'], _verified: true, accountStatus: 'active' })
    // The token is a real session: Payload accepts it
    const me = await payload.auth({ headers: new Headers({ Authorization: `JWT ${result.token}` }) })
    expect(me.user?.email).toBe(NEW)
    await expect(redeemCode(payload, { email: NEW, code })).rejects.toThrow(/expired/)
  })

  it('refuses a suspended account', async () => {
    await payload.create({
      collection: 'users',
      overrideAccess: true,
      disableVerificationEmail: true,
      data: { email: SUSPENDED, password: 'test-password-12345', name: 'Test Code Suspended', roles: ['buyer'], accountStatus: 'suspended', _verified: true, isSample: true } as never,
    })
    const code = await issueCode(payload, SUSPENDED)
    await expect(redeemCode(payload, { email: SUSPENDED, code })).rejects.toThrow(/cannot sign in/)
  })
})
