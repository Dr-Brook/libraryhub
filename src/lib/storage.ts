import { mkdirSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

let cachedMediaDir: string | undefined

function resolveStoragePath(value: string, name: 'DATA_DIR' | 'MEDIA_DIR'): string {
  const expanded =
    value === '~' || value.startsWith('~/') ? path.join(os.homedir(), value.slice(1)) : value

  if (!path.isAbsolute(expanded) && process.env.NODE_ENV === 'production') {
    throw new Error(
      `[libraryhub] ${name} must be an absolute path in production (received "${value}"). Relative paths live inside the deployment folder and are lost on the next deploy.`,
    )
  }

  return path.resolve(expanded)
}

/**
 * Optional directory for data that must survive a redeploy (SQLite file and
 * uploads). Managed Node hosts build every release into a fresh folder, so
 * relative paths inside the app are wiped on the next deploy.
 */
export function getDataDir(): string | undefined {
  const configured = process.env.DATA_DIR?.trim()
  return configured ? resolveStoragePath(configured, 'DATA_DIR') : undefined
}

/** Throws when the directory cannot be created. */
export function ensureDirectory(dir: string): void {
  mkdirSync(dir, { recursive: true })
}

/**
 * Uploaded files. MEDIA_DIR wins; otherwise they sit next to the SQLite file in
 * DATA_DIR, falling back to ./media for local development.
 */
export function getMediaDir(): string {
  if (cachedMediaDir) return cachedMediaDir

  const configured = process.env.MEDIA_DIR?.trim()
  const dataDir = getDataDir()
  const dir = configured
    ? resolveStoragePath(configured, 'MEDIA_DIR')
    : dataDir
      ? path.join(dataDir, 'media')
      : path.resolve('media')

  if (process.env.NODE_ENV === 'production' && !configured && !dataDir) {
    console.warn(
      '[libraryhub] DATA_DIR and MEDIA_DIR are not set. Uploads will be stored inside the deployment folder and lost on the next deploy. Set DATA_DIR to a persistent absolute path.',
    )
  }

  try {
    ensureDirectory(dir)
  } catch (error) {
    console.warn(
      `[libraryhub] Could not create the media directory ${dir}. Set MEDIA_DIR or DATA_DIR to a writable path. Uploads will fail until this is fixed.`,
      error,
    )
  }

  cachedMediaDir = dir
  return dir
}
