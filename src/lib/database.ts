export const DEFAULT_DATABASE_URL = 'file:./libraryhub.db'

export function getDatabaseUrl() {
  return process.env.DATABASE_URL || DEFAULT_DATABASE_URL
}
