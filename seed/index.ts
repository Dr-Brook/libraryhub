import { getPayload } from 'payload'
import config from '../src/payload.config.js'
import { seedLibraries, seedOfferings } from './seed-data.js'

const lexical = (text: string) => ({
  root: {
    type: 'root',
    children: [
      {
        type: 'paragraph',
        version: 1,
        children: [{ type: 'text', version: 1, text }],
      },
    ],
    direction: 'ltr',
    format: 'left',
    indent: 0,
    version: 1,
  },
})

async function seed() {
  const isProduction = process.env.NODE_ENV === 'production'
  const payload = await getPayload({ config })

  let created = 0
  let skipped = 0
  const failures: string[] = []
  const libraryMap: Record<string, any> = {}

  if (isProduction) {
    console.log('Skipping admin user in production — run `npm run admin:create` with ADMIN_EMAIL and ADMIN_PASSWORD.')
  } else {
    const existingAdmin = await payload.find({
      collection: 'users',
      where: { email: { equals: 'admin@libraryhub.org' } },
      limit: 1,
    })

    if (existingAdmin.totalDocs > 0) {
      skipped += 1
    } else {
      await payload.create({
        collection: 'users',
        data: { email: 'admin@libraryhub.org', password: 'admin', name: 'Admin User' },
      })
      created += 1
      console.log('  + admin@libraryhub.org (demo login)')
    }
  }

  for (const lib of seedLibraries) {
    const existing = await payload.find({
      collection: 'libraries',
      where: { slug: { equals: lib.slug } },
      limit: 1,
    })

    if (existing.totalDocs > 0) {
      libraryMap[lib.slug] = existing.docs[0].id
      skipped += 1
      continue
    }

    try {
      const createdLibrary = await payload.create({
        collection: 'libraries',
        data: {
          name: lib.name,
          slug: lib.slug,
          state: lib.state,
          county: lib.county || undefined,
          city: lib.city || undefined,
          description: lexical(lib.description) as any,
          categories: lib.categories as any,
          website: lib.website || undefined,
          phone: lib.phone || undefined,
          address: lib.address || undefined,
          hours: lib.hours || undefined,
          featured: lib.featured,
        },
      })

      libraryMap[lib.slug] = createdLibrary.id
      created += 1
      console.log(`  + ${lib.name}`)
    } catch (error: any) {
      failures.push(`${lib.name}: ${error?.message ?? error}`)
    }
  }

  for (const offering of seedOfferings) {
    const libraryId = libraryMap[offering.librarySlug]

    if (!libraryId) {
      failures.push(`${offering.title}: library "${offering.librarySlug}" is missing`)
      continue
    }

    const existing = await payload.find({
      collection: 'offerings',
      where: { slug: { equals: offering.slug } },
      limit: 1,
    })

    if (existing.totalDocs > 0) {
      skipped += 1
      continue
    }

    try {
      await payload.create({
        collection: 'offerings',
        data: {
          title: offering.title,
          slug: offering.slug,
          library: libraryId,
          category: offering.category as any,
          description: lexical(offering.description) as any,
        },
      })
      created += 1
    } catch (error: any) {
      failures.push(`${offering.title}: ${error?.message ?? error}`)
    }
  }

  // Close the database handle so the script exits instead of hanging.
  await payload.destroy()

  console.log(
    `\nSeeding finished: ${created} created, ${skipped} already present, ${failures.length} failed.`,
  )

  if (failures.length > 0) {
    failures.forEach((failure) => console.error(`  ❌ ${failure}`))
    process.exitCode = 1
  }
}

seed().catch((error) => {
  console.error('❌ Seeding failed:', error)
  process.exit(1)
})
