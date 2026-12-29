import { defineType, defineField } from 'sanity'

export const post = defineType({
  name: 'post',
  title: 'Blog Post',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title' }
    }),
    defineField({
      name: 'description',
      title: 'Direct answer / meta description',
      type: 'text',
      description: 'Answer the main query directly in 1–2 concise sentences.',
      validation: (rule) => rule.required().max(220).custom((value, context) => {
        // The published Chinese summaries fit into fewer characters.
        const text = value?.trim() ?? ''
        if (!text) return 'Tavsif kiriting.'
        return context.document?.language === 'zh' || text.length >= 70 || 'Kamida 70 belgi kiriting.'
      }),
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'string',
      initialValue: 'Baxtiyorjon Gaziyev',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'keywords',
      title: 'Topics and entities',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'array',
      of: [
        { type: 'block' },
        { type: 'image' },
        {
          type: 'object',
          name: 'articleCallout',
          title: 'Callout Block',
          fields: [
            defineField({
              name: 'kind',
              title: 'Type',
              type: 'string',
              options: {
                list: [
                  { title: 'Amaliy maslahat (Tip)', value: 'tip' },
                  { title: 'Amaliy misol (Example)', value: 'example' },
                  { title: 'Asosiy xulosa (Takeaway)', value: 'takeaway' },
                  { title: 'Tekshiruv ro‘yxati (Checklist)', value: 'checklist' },
                  { title: 'Muhim ogohlantirish (Warning)', value: 'warning' },
                ],
              },
              initialValue: 'tip',
              validation: (rule) => rule.required(),
            }),
            defineField({ name: 'title', title: 'Sarlavha (ixtiyoriy)', type: 'string' }),
            defineField({ name: 'body', title: 'Matn', type: 'text', rows: 3 }),
            defineField({
              name: 'items',
              title: 'Ro‘yxat bandlari',
              type: 'array',
              of: [{ type: 'string' }],
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'body', kind: 'kind' },
            prepare: ({ title, subtitle, kind }) => ({
              title: title || `[${kind || 'tip'}]`,
              subtitle,
            }),
          },
        },
        {
          type: 'object',
          name: 'articleTable',
          title: 'Comparison Table',
          fields: [
            defineField({
              name: 'headers',
              title: 'Ustun sarlavhalari',
              type: 'array',
              of: [{ type: 'string' }],
            }),
            defineField({
              name: 'rows',
              title: 'Qatorlar',
              type: 'array',
              of: [
                {
                  type: 'object',
                  name: 'articleTableRow',
                  fields: [
                    defineField({
                      name: 'cells',
                      title: 'Kataklar',
                      type: 'array',
                      of: [{ type: 'string' }],
                    }),
                  ],
                },
              ],
            }),
          ],
          preview: {
            select: { headers: 'headers' },
            prepare: ({ headers }) => ({
              title: Array.isArray(headers) ? headers.filter(Boolean).join(' | ') : 'Jadval',
            }),
          },
        },
      ]
    }),
    defineField({
      name: 'image',
      title: 'Cover Image',
      type: 'image',
      options: { hotspot: true }
    }),
    defineField({
      name: 'coverImage',
      title: 'Blog cover (auto)',
      description: 'Blog avtomati Drive papkasidagi tayyor rasmdan qo‘yadi. Bo‘sh bo‘lsa saytda chizma zaxira muqova chiqadi; o‘z rasmingizni ham yuklashingiz mumkin.',
      type: 'image',
      options: { hotspot: true }
    }),
    defineField({
      name: 'coverGeneratedAt',
      title: 'Cover generated at',
      type: 'datetime',
      readOnly: true,
    }),
    defineField({
      name: 'coverDriveFileId',
      title: 'Cover source (Google Drive)',
      description: 'Muqova Drive papkasidan olingan bo‘lsa — fayl belgisi. O‘chirsangiz avtomat faylni qayta oladi.',
      type: 'string',
      readOnly: true,
    }),
    defineField({
      name: 'coverSource',
      title: 'Cover generator',
      type: 'string',
      readOnly: true,
    }),
    defineField({
      name: 'originalDate',
      title: 'Dastlabki nashr sanasi',
      type: 'date',
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
    }),
    defineField({
      name: 'sources',
      title: 'Sources',
      description: 'Add only primary or authoritative sources that support article claims.',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Source title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Source URL',
              type: 'url',
              validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] }),
            }),
            defineField({
              name: 'publisher',
              title: 'Publisher',
              type: 'string',
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'publisher' },
          },
        },
      ],
    }),
    defineField({
      name: 'faq',
      title: 'FAQ (FAQPage JSON-LD)',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'faqItem',
          fields: [
            defineField({ name: 'question', title: 'Savol', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'answer', title: 'Javob', type: 'text', rows: 3, validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: 'question', subtitle: 'answer' } },
        },
      ],
    }),
    defineField({
      name: 'relatedService',
      title: 'Bog‘liq xizmat sahifasi',
      type: 'string',
      description: 'Masalan /xizmatlar/logo-dizayni — maqola oxirida havola chiqadi.',
    }),
    defineField({
      name: 'autopilotTopicId',
      title: 'Blog avtomati mavzu ID',
      type: 'string',
      readOnly: true,
      description: 'Avtomat yozgan maqolada to‘ldiriladi (takror mavzuni oldini oladi).',
    }),
    defineField({
      name: 'language',
      title: 'Language',
      type: 'string',
      options: {
        list: [
          { title: 'Uzbek', value: 'uz' },
          { title: 'Russian', value: 'ru' },
          { title: 'English', value: 'en' },
          { title: 'Chinese', value: 'zh' }
        ]
      }
    })
  ]
})
