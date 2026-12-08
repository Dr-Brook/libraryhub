/**
 * Single-file Node entry point for hosts that start the app themselves, such
 * as cPanel's "Setup Node.js App" (Phusion Passenger).
 *
 * Passenger runs this file with no arguments and expects the process to listen
 * on the port it provides in $PORT. `next start` cannot be used there because
 * the startup file cannot take arguments, so this file boots the Next.js server
 * in-process. `npm start` runs this file too; local development still uses
 * `npm run dev`.
 */
import { accessSync, constants, existsSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import next from 'next'

import { assertMigratableDatabase } from './src/lib/preflight.mjs'

const PREFIX = '[libraryhub]'
const root = path.dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const { loadEnvConfig } = require('@next/env')

function fail(message) {
  console.error(`${PREFIX} ${message}`)
  process.exit(1)
}

// Passenger and `npm start` both run a production build. A supervisor may
// start the file from another directory, so resolve everything against the
// application folder rather than inheriting its working directory.
process.chdir(root)
process.env.NODE_ENV = 'production'
loadEnvConfig(root, false)

if (!process.env.PAYLOAD_SECRET?.trim()) {
  fail(
    [
      'PAYLOAD_SECRET is not set, so Payload cannot start.',
      'In cPanel open Setup Node.js App -> your application -> Environment variables,',
      'add PAYLOAD_SECRET with a long random value, then Restart the application.',
      "Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\"",
    ].join('\n'),
  )
}

// Keep the SQLite file and uploads outside the application folder by default.
// cPanel keeps the home directory across restarts and redeploys, while the
// application folder can be replaced by a Git pull or a new upload.
function expandHome(value) {
  return value === '~' || value.startsWith('~/') ? path.join(os.homedir(), value.slice(1)) : value
}

function normalizePathEnv(name, example) {
  const value = process.env[name]?.trim()

  if (!value) {
    // storage.ts trims too; clear the value so this file and Payload agree on
    // "unset" instead of one treating whitespace as a path.
    delete process.env[name]
    return undefined
  }

  const expanded = expandHome(value)
  if (!path.isAbsolute(expanded)) {
    fail(`${name} must be an absolute path in production (received "${value}"). Use an absolute path such as ${example}.`)
  }

  process.env[name] = expanded
  return expanded
}

const configuredDataDir = normalizePathEnv('DATA_DIR', '~/libraryhub-data')
normalizePathEnv('MEDIA_DIR', '~/libraryhub-data/media')

if (!configuredDataDir && !process.env.DATABASE_URL?.trim()) {
  process.env.DATA_DIR = path.join(os.homedir(), 'libraryhub-data')
  console.log(
    `${PREFIX} DATA_DIR is not set; using ${process.env.DATA_DIR} for the database and uploads. Set DATA_DIR to a unique folder when this account runs more than one LibraryHub app.`,
  )
}

for (const name of ['DATA_DIR', 'MEDIA_DIR']) {
  const dir = process.env[name]
  if (!dir) continue

  try {
    mkdirSync(dir, { recursive: true })
    accessSync(dir, constants.W_OK)
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    fail(`${name} ${dir} is not writable (${reason}). Fix the path or its permissions in cPanel, then restart.`)
  }
}

if (!process.env.SERVER_URL?.trim()) {
  console.warn(
    `${PREFIX} SERVER_URL is not set. Add it in cPanel (for example https://dmvlibraryinfo.itsbrook.com) so the admin and API accept requests from your domain.`,
  )
}

if (!existsSync(path.join(root, '.next', 'BUILD_ID'))) {
  fail(
    [
      'No production build found in .next.',
      'In cPanel set Application mode to Development, click Run NPM Install, then',
      'set Application mode back to Production and run the "build" script',
      '(Run JS script -> build). Restart when the build finishes.',
      'In a terminal in the application folder, run: npm run build',
      'Do not run npm ci there; cPanel keeps node_modules as a symlink.',
    ].join('\n'),
  )
}

const port = Number(process.env.PORT) || 3000
const databaseUrl =
  process.env.DATABASE_URL?.trim() ||
  `file:${path.join(process.env.DATA_DIR || root, 'libraryhub.db')}`

async function start() {
  // Payload would block the first request on an interactive migration prompt
  // for a database that `payload dev` created. Reject it before Next starts.
  await assertMigratableDatabase(databaseUrl)

  const app = next({ dev: false, dir: root })
  const handle = app.getRequestHandler()

  await app.prepare()

  const server = createServer((req, res) => {
    handle(req, res).catch((error) => {
      console.error(`${PREFIX} Request failed: ${req.method} ${req.url}`, error)
      if (!res.headersSent) {
        res.statusCode = 500
        res.setHeader('content-type', 'text/plain; charset=utf-8')
      }
      res.end('Internal Server Error')
    })
  })

  server.on('error', (error) => {
    console.error(`${PREFIX} Could not listen on port ${port}.`, error)
    process.exit(1)
  })

  server.listen(port, () => {
    console.log(`${PREFIX} Ready on port ${port}.`)
  })

  let closing = false
  const shutdown = (signal) => {
    if (closing) return
    closing = true
    console.log(`${PREFIX} ${signal} received; shutting down.`)
    server.close()
    app
      .close()
      .catch(() => {})
      .finally(() => process.exit(0))
    setTimeout(() => process.exit(0), 5000).unref()
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

start().catch((error) => {
  if (error instanceof Error && error.message.startsWith(PREFIX)) {
    console.error(error.message)
  } else {
    console.error(`${PREFIX} The server failed to start.`, error)
  }
  process.exit(1)
})
