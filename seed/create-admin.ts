import { getPayload } from 'payload'
import config from '../src/payload.config.js'

const email = process.env.ADMIN_EMAIL
const password = process.env.ADMIN_PASSWORD

async function createAdmin() {
  if (!email || !password) {
    console.error(
      'ADMIN_EMAIL and ADMIN_PASSWORD must be set, e.g.\n' +
        '  ADMIN_EMAIL=you@example.com ADMIN_PASSWORD="a-long-password" npm run admin:create',
    )
    process.exit(1)
  }

  if (password.length < 8) {
    console.error('ADMIN_PASSWORD must be at least 8 characters.')
    process.exit(1)
  }

  const payload = await getPayload({ config })

  try {
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
    })

    if (existing.totalDocs > 0) {
      await payload.update({
        collection: 'users',
        id: existing.docs[0].id,
        data: { password },
      })
      console.log(`Updated the password for ${email}.`)
      return
    }

    await payload.create({
      collection: 'users',
      data: { email, password, name: 'Administrator' },
    })
    console.log(`Created the admin user ${email}.`)
  } finally {
    // Close the database handle so the script exits instead of hanging.
    await payload.destroy()
  }
}

createAdmin().catch((error) => {
  console.error('Could not create the admin user:', error)
  process.exit(1)
})
