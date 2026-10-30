import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

export const testUser = {
  email: 'e2e-staff@baltoro.test',
  password: 'e2e-test-password-1',
}

/** Seeds a verified staff user for e2e admin tests. */
export async function seedTestUser(): Promise<void> {
  const payload = await getPayload({ config })
  await payload.delete({ collection: 'users', where: { email: { equals: testUser.email } } })
  await payload.create({
    collection: 'users',
    disableVerificationEmail: true,
    data: { ...testUser, name: 'E2E Staff', roles: ['staff'], accountStatus: 'active', _verified: true },
  })
}

/** Cleans up the test user after tests */
export async function cleanupTestUser(): Promise<void> {
  const payload = await getPayload({ config })
  await payload.delete({ collection: 'users', where: { email: { equals: testUser.email } } })
}
