import { existsSync } from 'node:fs'
import path from 'node:path'

const PREFIX = '[libraryhub]'

let sqlitePromise

/**
 * `node:sqlite` exists from Node 22.5 but is only available without a flag in
 * recent releases. Skip the preflight rather than crash when the host's Node
 * build does not expose it; Payload still applies migrations itself.
 */
async function loadSqlite() {
  sqlitePromise ??= (async () => {
    try {
      return await import('node:sqlite')
    } catch {
      console.warn(
        `${PREFIX} Skipping the database preflight: this Node.js runtime does not provide node:sqlite. Use Node.js 22.23.5 or newer.`,
      )
      return null
    }
  })()

  return sqlitePromise
}

/**
 * Payload's automatic production migrations prompt interactively when the
 * database was created by `payload dev` (its batch -1 marker). On a server with
 * no terminal that blocks the first request, so reject such a database up front
 * with an actionable error.
 *
 * Plain ESM on purpose: both `src/instrumentation.ts` and the standalone
 * `server.js` (cPanel/Passenger) load it before Payload initializes.
 *
 * @param {string} databaseUrl
 * @returns {Promise<void>}
 */
export async function assertMigratableDatabase(databaseUrl) {
  if (!databaseUrl.startsWith('file:')) return

  const filePath = databaseUrl.slice('file:'.length)
  if (!filePath || filePath.startsWith(':memory:')) return

  const resolved = path.resolve(filePath)
  if (!existsSync(resolved)) return

  const sqlite = await loadSqlite()
  if (!sqlite) return

  const { DatabaseSync } = sqlite
  /** @type {import('node:sqlite').DatabaseSync} */
  let db
  try {
    db = new DatabaseSync(resolved, { readOnly: true })
  } catch (error) {
    // Locked or otherwise unreadable here; let Payload decide.
    console.warn(`${PREFIX} Could not inspect ${resolved} before migrating.`, error)
    return
  }

  try {
    const rows = db
      .prepare("select name from sqlite_master where type = 'table'")
      .all()
    const tables = new Set(rows.map((row) => String(row.name)))

    if (!tables.has('payload_migrations')) {
      if (tables.has('libraries')) {
        throw new Error(
          `${PREFIX} ${resolved} has LibraryHub tables but no migration history. It was created by Payload's development schema push. Start with an empty DATA_DIR, or migrate it interactively on a machine with a terminal.`,
        )
      }
      return
    }

    const devRow = db
      .prepare('select 1 as dev from payload_migrations where batch = -1 limit 1')
      .get()

    if (devRow) {
      throw new Error(
        `${PREFIX} ${resolved} was created by \`payload dev\` and cannot be migrated automatically: Payload would wait on an interactive prompt. Start with an empty DATA_DIR and add content through /admin.`,
      )
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith(PREFIX)) throw error
    console.warn(`${PREFIX} Could not inspect ${resolved} before migrating.`, error)
  } finally {
    db.close()
  }
}
