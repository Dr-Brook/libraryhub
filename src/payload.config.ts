import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { getDatabaseUrl } from './lib/database'
import { Libraries } from './collections/Libraries'
import { Offerings } from './collections/Offerings'
import { Pages } from './collections/Pages'
import { Media } from './collections/Media'
import { Users } from './collections/Users'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Public origin of the deployment, e.g. https://libraryhub.example.com.
// Left unset in development so Payload derives it from the request.
const serverURL = process.env.SERVER_URL || process.env.NEXT_PUBLIC_SERVER_URL

const allowedOrigins = Array.from(
  new Set(
    [
      serverURL,
      'http://localhost:3000',
      'http://localhost:3003',
      ...(process.env.PAYLOAD_ALLOWED_ORIGINS?.split(',') ?? []),
    ]
      .map((origin) => origin?.trim())
      .filter((origin): origin is string => Boolean(origin)),
  ),
)

const secret =
  process.env.PAYLOAD_SECRET ||
  (process.env.NODE_ENV !== 'production' ? 'libraryhub-dev-secret-change-in-production' : '')

if (!secret) {
  throw new Error('PAYLOAD_SECRET must be set in production. Add it to the environment before building or starting the app.')
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Libraries, Offerings, Pages, Media, Users],
  editor: lexicalEditor({}),
  serverURL,
  cors: allowedOrigins,
  csrf: allowedOrigins,
  db: sqliteAdapter({
    client: {
      url: getDatabaseUrl(),
    },
  }),
  plugins: [
    seoPlugin({
      collections: ['libraries', 'offerings', 'pages'],
    }),
  ],
  secret,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  sharp,
})
