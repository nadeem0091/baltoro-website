// Creates the Owner account, or gives the Owner role to an existing account.
// Run on your own computer:  npm run create-owner
// It asks for your email, name and password in the terminal. The password is
// hidden while you type and goes only into the database (as a secure hash).
import config from '@payload-config'
import { getPayload } from 'payload'
import readline from 'node:readline'

function ask(question: string, hidden = false): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
  if (hidden) {
    // Print the question, then print nothing for each key pressed
    const write = (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput.bind(rl)
    ;(rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      if (s.includes(question)) write(s)
    }
  }
  return new Promise((resolve) =>
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) process.stdout.write('\n')
      resolve(answer.trim())
    }),
  )
}

const payload = await getPayload({ config })
const email = (await ask('Your email: ')).toLowerCase()
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.log('That does not look like an email address. Nothing was changed.')
  process.exit(1)
}

const existing = (await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
if (existing) {
  if (existing.isSample) {
    console.log('That is a sample account. Use your own email address. Nothing was changed.')
    process.exit(1)
  }
  const yes = (await ask(`An account for ${email} exists. Make it the Owner? (yes/no): `)).toLowerCase()
  if (yes !== 'yes') process.exit(0)
  await payload.update({
    collection: 'users',
    id: existing.id,
    overrideAccess: true,
    data: { roles: [...new Set([...(existing.roles ?? []), 'owner' as const])], accountStatus: 'active' },
  })
  console.log(`Done. ${email} is now the Owner. Sign in at /admin.`)
  process.exit(0)
}

const name = await ask('Your name: ')
const password = await ask('Choose a password (at least 12 characters): ', true)
const again = await ask('Type the password again: ', true)
if (password.length < 12 || password !== again) {
  console.log(password !== again ? 'The two passwords are different. Nothing was changed.' : 'Please use at least 12 characters. Nothing was changed.')
  process.exit(1)
}
await payload.create({
  collection: 'users',
  overrideAccess: true,
  disableVerificationEmail: true,
  data: { email, name: name || 'Owner', password, roles: ['owner', 'buyer'], accountStatus: 'active', _verified: true, isSample: false },
})
console.log(`Done. Your Owner account ${email} is ready. Sign in at /admin.`)
process.exit(0)
