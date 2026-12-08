/**
 * CommonJS startup alias for cPanel's Node.js selector.
 *
 * Phusion Passenger loads the application startup file as CommonJS. A `.cjs`
 * filename is always CommonJS even though package.json declares
 * "type": "module", so this is the safest startup filename; it loads the ESM
 * entry point, which validates the environment and starts Next.js.
 */
import('./server.js').catch((error) => {
  console.error('[libraryhub] Failed to load server.js', error)
  process.exit(1)
})
