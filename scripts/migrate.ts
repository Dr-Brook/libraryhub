import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createClient } from '@libsql/client'
import { getDatabaseUrl } from '../src/lib/database'

// The Payload CLI loads .env / .env.local / .env.production itself; load the
// same files here so the guard below inspects the database that will migrate.
// @next/env ships a CommonJS bundle, so require it instead of importing a name.
const require = createRequire(import.meta.url)
const { loadEnvConfig } = require('@next/env') as {
  loadEnvConfig: (dir: string) => unknown
}
loadEnvConfig(process.cwd())

async function main() {
  const databaseUrl = getDatabaseUrl()
  const filePath = databaseUrl.startsWith('file:') ? databaseUrl.slice('file:'.length) : null

  if (filePath && existsSync(filePath)) {
    const client = createClient({ url: databaseUrl })

    try {
      const result = await client.execute("select name from sqlite_master where type = 'table'")
      const tables = new Set(result.rows.map((row) => String(row.name)))

      if (!tables.has('payload_migrations') && tables.has('libraries')) {
        console.error(
          '[libraryhub] This database already has LibraryHub tables but no migration history.\n' +
            "It was created by Payload's development schema push — for example, a dev database copied to the server.\n" +
            'Back it up and deploy against an empty database, or run `npx payload migrate` interactively to review the schema changes.',
        )
        process.exit(1)
      }

      if (tables.has('payload_migrations')) {
        const applied = await client.execute('select name from payload_migrations')
        const devPushed = applied.rows.some((row) => String(row.name) === 'dev')

        if (devPushed) {
          console.error(
            '[libraryhub] This database was pushed into shape by `payload dev`, not by migrations.\n' +
              'Payload refuses to migrate it without an interactive confirmation because data loss is possible.\n' +
              'Back it up (and keep a copy), then run `npx payload migrate` there yourself to review and apply the changes.',
          )
          process.exit(1)
        }
      }
    } finally {
      client.close()
    }
  }

  execSync('payload migrate', { stdio: 'inherit' })
}

main().catch((error) => {
  console.error('[libraryhub] Migration failed:', error)
  process.exit(1)
})
