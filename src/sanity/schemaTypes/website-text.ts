import { defineArrayMember, defineField, defineType } from 'sanity'
import { containsPrice } from '../../lib/sales-content/editorial'
import { formatTokens, isEditorialText } from '../../lib/website-copy'

const languages = [
  ['uz', 'O‘zbekcha'], ['ru', 'Русский'], ['en', 'English'], ['zh', '中文'],
] as const

type Entry = { path?: string; baseline?: Record<string, string> }

export const websiteText = defineType({
  name: 'websiteText', type: 'document', title: 'Sayt matnlari',
  orderings: [{ title: 'Bo‘lim nomi', name: 'byTitle', by: [{ field: 'title', direction: 'asc' }] }],
  fields: [
    defineField({ name: 'title', title: 'Bo‘lim', type: 'string', readOnly: true }),
    defineField({ name: 'catalogContent', type: 'boolean', hidden: true, readOnly: true }),
    defineField({ name: 'section', type: 'string', readOnly: true, hidden: true }),
    defineField({
      name: 'entries', title: 'Matnlar', type: 'array',
      description: 'Kerakli qatorni oching. Faqat yangilanayotgan tilni tahrirlang. Maydonni bo‘sh qoldirsangiz, saytning dastlabki matni ishlatiladi.',
      options: { sortable: false, disableActions: ['add', 'remove', 'duplicate', 'copy'] },
      of: [defineArrayMember({
        name: 'websiteTextRow', type: 'object', title: 'Matn',
        fields: [
          defineField({ name: 'path', type: 'string', title: 'Kalit', readOnly: true }),
          defineField({
            name: 'baseline', type: 'object', hidden: true, readOnly: true,
            fields: languages.map(([name]) => defineField({ name, type: 'text' })),
          }),
          ...languages.map(([name, title]) => defineField({
            name, type: 'text', title, rows: 3,
            hidden: ({ parent }) => !(parent as Entry)?.baseline?.[name],
            validation: rule => rule.max(5000).custom((value, context) => {
              if (!value) return true
              const entry = context.parent as Entry
              if (!entry?.path || !isEditorialText(entry.path, value)) return 'Oddiy matn kiriting. HTML va telefon raqamlari uchun boshqa maydonlar bor.'
              const original = entry.baseline?.[name] || ''
              if (containsPrice(value) && (context.document?.catalogContent || !containsPrice(original))) {
                return 'Narxni “Xizmatlar va paketlar” bo‘limida yangilang.'
              }
              const tokens = formatTokens(original)
              return formatTokens(value) === tokens || 'O‘zgaruvchi belgilarni aslicha qoldiring. ' + tokens
            }),
          })),
        ],
        preview: { select: { title: 'uz', subtitle: 'path' } },
      })],
    }),
  ],
  preview: { select: { title: 'title' } },
})
