import path from 'node:path'

import { ensureDirectory, getDataDir } from './storage'

export const DEFAULT_DATABASE_URL = 'file:./libraryhub.db'

/** Hide credentials and query tokens before a URL reaches runtime logs. */
export function describeDatabaseUrl(url: string): string {
  if (url.startsWith('file:')) return url

  try {
    const parsed = new URL(url)
    if (parsed.username) parsed.username = '***'
    if (parsed.password) parsed.password = '***'
    if (parsed.search) parsed.search = ''
    return parsed.toString()
  } catch {
    return url.split('?')[0]
  }
}

export function getDatabaseUrl(): string {
  const configured = process.env.DATABASE_URL?.trim()
  const dataDir = getDataDir()
  const url = configured || (dataDir ? `file:${path.join(dataDir, 'libraryhub.db')}` : DEFAULT_DATABASE_URL)
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build'

  if (url.startsWith('file:')) {
    const filePath = url.slice('file:'.length)

    if (configured && filePath && !path.isAbsolute(filePath) && !filePath.startsWith(':memory:')) {
      console.warn(
        `[libraryhub] DATABASE_URL points at a relative path (${filePath}). It will move with the deployment folder; use an absolute path unless the working directory is persistent.`,
      )
    }

    // libSQL creates the file, but not missing parent directories.
    if (filePath && !filePath.startsWith(':memory:')) {
      const dir = path.dirname(path.resolve(filePath))

      try {
        ensureDirectory(dir)
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error)

        if (isBuild) {
          console.warn(
            `[libraryhub] Could not create the database directory ${dir} during the build; the server will create it at runtime. (${reason})`,
          )
        } else {
          throw new Error(
            `[libraryhub] Cannot create the database directory ${dir} (${reason}). Set DATABASE_URL or DATA_DIR to a writable path.`,
          )
        }
      }
    }
  }

  if (process.env.NODE_ENV === 'production' && !configured && !dataDir) {
    console.warn(
      '[libraryhub] DATA_DIR and DATABASE_URL are not set. The SQLite file will live inside the deployment folder and be lost on the next deploy. Set DATA_DIR to a persistent absolute path.',
    )
  }

  return url
}
