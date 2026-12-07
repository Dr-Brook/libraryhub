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

const NO_MIGRATION_HISTORY =
  '[libraryhub] This database already has LibraryHub tables but no migration history.\n' +
  "It was created by Payload's development schema push — for example, a dev database copied to the server.\n" +
  'Back it up and deploy against an empty database, or run `npx payload migrate` interactively to review the schema changes.'

const DEV_PUSHED_DATABASE =
  '[libraryhub] This database was pushed into shape by `payload dev`, not by migrations.\n' +
  'Payload refuses to migrate it without an interactive confirmation because data loss is possible.\n' +
  'Back it up (and keep a copy), then run `npx payload migrate` there yourself to review and apply the changes.'

/**
 * Returns the reason this database must not be migrated automatically, or null
 * when it is safe to hand to the Payload CLI.
 */
async function migrationBlockReason(databaseUrl: string): Promise<string | null> {
  const filePath = databaseUrl.startsWith('file:') ? databaseUrl.slice('file:'.length) : null

  if (!filePath || !existsSync(filePath)) return null

  const client = createClient({ url: databaseUrl })

  try {
    const schema = await client.execute("select name from sqlite_master where type = 'table'")
    const tables = new Set(schema.rows.map((row) => String(row.name)))

    if (!tables.has('payload_migrations')) {
      return tables.has('libraries') ? NO_MIGRATION_HISTORY : null
    }

    const applied = await client.execute('select name from payload_migrations')
    const devPushed = applied.rows.some((row) => String(row.name) === 'dev')

    return devPushed ? DEV_PUSHED_DATABASE : null
  } finally {
    client.close()
  }
}

async function main() {
  const blocked = await migrationBlockReason(getDatabaseUrl())

  if (blocked) {
    console.error(blocked)
    process.exit(1)
  }

  execSync('payload migrate', { stdio: 'inherit' })
}

main().catch((error) => {
  console.error('[libraryhub] Migration failed:', error)
  process.exit(1)
})
