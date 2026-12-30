import { defineField, defineType } from 'sanity'

/** `/haqimizda` va `/credentials` jamoa bloki. Ism, lavozim va tajriba — egasi bergan ma'lumot. */
export const teamMember = defineType({
  name: 'teamMember',
  title: 'Jamoa a’zosi',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Ism (masalan, Hasan.Y)', type: 'string', validation: (r) => r.required().max(40) }),
    defineField({
      name: 'role',
      title: 'Lavozim',
      type: 'object',
      fields: [
        defineField({ name: 'uz', title: 'O‘zbek', type: 'string', validation: (r) => r.required() }),
        defineField({ name: 'ru', title: 'Rus', type: 'string' }),
        defineField({ name: 'en', title: 'Ingliz', type: 'string' }),
        defineField({ name: 'zh', title: 'Xitoy', type: 'string' }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({ name: 'years', title: 'Tajriba (yil)', type: 'number', validation: (r) => r.required().integer().min(0).max(60) }),
    defineField({
      name: 'photo',
      title: 'Portret (4:5)',
      type: 'image',
      options: { hotspot: true },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'isFounder', title: 'Asoschi (bitta kishi)', type: 'boolean', initialValue: false }),
    defineField({ name: 'order', title: 'Tartib raqami', type: 'number', initialValue: 99 }),
  ],
  preview: { select: { title: 'name', subtitle: 'role.uz', media: 'photo' } },
})
