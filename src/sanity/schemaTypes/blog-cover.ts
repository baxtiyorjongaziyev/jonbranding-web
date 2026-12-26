import { defineType, defineField } from 'sanity'

// Kodda (src/posts) turgan, Sanity'da hujjati yo'q maqolalar muqovasi. Blog avtomati to'ldiradi.
export const blogCover = defineType({
  name: 'blogCover',
  title: 'Blog cover (code posts)',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', readOnly: true }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', readOnly: true }),
    defineField({ name: 'coverImage', title: 'Blog cover (auto)', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'coverGeneratedAt', title: 'Cover generated at', type: 'datetime', readOnly: true }),
    defineField({ name: 'coverDriveFileId', title: 'Cover source (Google Drive)', type: 'string', readOnly: true }),
    defineField({ name: 'coverSource', title: 'Cover generator', type: 'string', readOnly: true }),
  ],
  preview: { select: { title: 'title', subtitle: 'slug.current', media: 'coverImage' } },
})
