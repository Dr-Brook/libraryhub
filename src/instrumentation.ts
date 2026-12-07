/**
 * Runs once when the Node server starts. Payload initializes lazily on the
 * first request, so this preflight gets a chance to reject a database that
 * would otherwise block on an interactive migration prompt.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'edge') return
  if (process.env.NODE_ENV !== 'production') return

  const [{ getDatabaseUrl }, { assertMigratableDatabase }] = await Promise.all([
    import('./lib/database'),
    import('./lib/migrations'),
  ])

  assertMigratableDatabase(getDatabaseUrl())
}
