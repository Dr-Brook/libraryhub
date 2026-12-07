import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    // Logos and photos are meant to be shown on the public site.
    read: () => true,
  },
  admin: {
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    description: 'Images and other media files',
  },
  upload: {
    // Point MEDIA_DIR at a persistent volume in production so uploads survive redeploys.
    staticDir: process.env.MEDIA_DIR || 'media',
    imageSizes: [
      { name: 'thumbnail', width: 300, height: 300, position: 'centre' },
      { name: 'small', width: 600, height: 600, position: 'centre' },
      { name: 'medium', width: 900, height: 900, position: 'centre' },
      { name: 'large', width: 1200, height: 1200, position: 'centre' },
    ],
    adminThumbnail: 'thumbnail',
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alt Text',
      admin: {
        description: 'Alternative text for accessibility',
      },
    },
  ],
}