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
    import('./lib/preflight.mjs'),
  ])

  try {
    await assertMigratableDatabase(getDatabaseUrl())
  } catch (error) {
    // Next logs instrumentation errors and keeps serving. Payload would then
    // wait on an interactive migration prompt during the first request, so
    // stop the process here and leave the reason in the server log.
    if (error instanceof Error && error.message.startsWith('[libraryhub]')) {
      console.error(error.message)
      console.error('[libraryhub] Refusing to start. Use an empty DATA_DIR and add content through /admin.')
      process.exit(1)
    }
    throw error
  }
}
