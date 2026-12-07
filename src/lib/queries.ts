import config from '@payload-config'
import { getPayload } from 'payload'
import type { Library, Offering } from '../payload-types'

export type QueryResult<T> = {
  docs: T[]
  failed: boolean
}

type FindOptions = {
  limit?: number
  depth?: number
}

async function find<T>(
  collection: 'libraries' | 'offerings',
  where: Record<string, unknown> = {},
  options: FindOptions = {},
): Promise<QueryResult<T>> {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection,
      where,
      limit: options.limit ?? 100,
      depth: options.depth ?? 0,
    } as any)

    return { docs: docs as T[], failed: false }
  } catch (error) {
    console.error(
      `[libraryhub] ${collection} query failed — check DATABASE_URL and that \`npm run db:migrate\` has been run.`,
      error,
    )
    return { docs: [], failed: true }
  }
}

export function findLibraries(
  where: Record<string, unknown> = {},
  options?: FindOptions,
): Promise<QueryResult<Library>> {
  return find<Library>('libraries', where, options)
}

export function findOfferings(
  where: Record<string, unknown> = {},
  options?: FindOptions,
): Promise<QueryResult<Offering>> {
  return find<Offering>('offerings', where, options)
}

export async function findLibraryBySlug(
  slug: string,
): Promise<{ library: Library | null; failed: boolean }> {
  const { docs, failed } = await find<Library>('libraries', { slug: { equals: slug } }, { limit: 1 })

  return { library: docs[0] ?? null, failed }
}
