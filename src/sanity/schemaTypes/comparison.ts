import { defineField, defineType } from 'sanity'

export function localized(name: string, title: string, multiline = false) {
  const field = multiline ? 'text' : 'string';
  return defineField({
    name, title, type: 'object',
    fields: [
      defineField({ name: 'uz', title: 'O‘zbekcha', type: field }),
      defineField({ name: 'ru', title: 'Русский', type: field }),
      defineField({ name: 'en', title: 'English', type: field }),
      defineField({ name: 'zh', title: '中文', type: field }),
    ],
  })
}

export const comparison = defineType({
  name: 'comparison',
  title: 'Oldin/Keyin',
  type: 'document',
  fields: [
    defineField({ name: 'project', title: 'Portfolio loyihasi', type: 'reference', to: [{ type: 'portfolio' }] }),
    defineField({ name: 'brand', title: 'Brend', type: 'string', validation: (rule) => rule.required() }),
    localized('label', 'Loyihani tanlash tugmasi'),
    localized('caption', 'Izoh', true),
    defineField({
      name: 'kind', title: 'Taqqoslash turi', type: 'string', initialValue: 'logo',
      options: { list: [
        { title: 'Logotip yoki dizayn', value: 'logo' },
        { title: 'Suratlar', value: 'photo' },
        { title: 'Avvalgi nom va yangi logotip', value: 'name' },
        { title: 'Qadoq', value: 'pack' },
      ] },
    }),
    defineField({
      name: 'oldName', title: 'Avvalgi nom', type: 'string',
      hidden: ({ document }) => document?.kind !== 'name',
      validation: (rule) => rule.custom((value, ctx) => ctx.document?.kind === 'name' && !value?.trim()
        ? 'Oldingi nomni kiriting' : true),
    }),
    defineField({
      name: 'oldImg', title: 'Oldin', type: 'image',
      hidden: ({ document }) => document?.kind === 'name',
      validation: (rule) => rule.custom((value, ctx) => ctx.document?.kind !== 'name' && !value?.asset
        ? 'Avvalgi rasmni tanlang' : true),
    }),
    defineField({ name: 'newImg', title: 'Keyin', type: 'image', validation: (rule) => rule.required() }),
    defineField({ name: 'order', title: 'Tartib', type: 'number', initialValue: 99 }),
    defineField({ name: 'hidden', title: 'Saytda yashirish', type: 'boolean', initialValue: false }),
    defineField({ name: 'oldHint', title: 'Oldingi rasm izohi', type: 'string', hidden: true }),
    defineField({ name: 'newHint', title: 'Yangi rasm izohi', type: 'string', hidden: true }),
  ],
  preview: { select: { title: 'brand', subtitle: 'caption.uz', media: 'newImg' } },
})
