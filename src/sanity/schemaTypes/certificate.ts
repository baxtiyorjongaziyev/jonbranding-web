import { defineField, defineType } from 'sanity'

/**
 * Jon Branding olib bergan tovar belgisi guvohnomalari.
 * Sanalar va sinflar guvohnomadan ko‘chiriladi, taxmin yozilmaydi.
 * Dataset ochiq: faqat ko‘rsatishga rozi bo‘lgan mijoz kiritiladi.
 */
export const certificate = defineType({
  name: 'certificate',
  title: 'Patent guvohnomasi',
  type: 'document',
  fields: [
    defineField({
      name: 'number',
      title: 'Guvohnoma raqami',
      type: 'string',
      validation: (r) => r.required().regex(/^MGU \d+$/, { name: 'MGU 12345' }),
    }),
    defineField({ name: 'brand', title: 'Brend', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'owner',
      title: 'Egasi',
      type: 'string',
      description: 'Ism + familiya va otasining ismi bosh harfi (masalan, AKMALJON T. D.). To‘liq F.I.Sh. yozilmaydi.',
      validation: (r) => [
        r.required(),
        r.custom((value) => !value || /^\S+(?: \S{1,2}\.){1,2}$|MCHJ|MChJ/.test(value)
          ? true
          : 'To‘liq F.I.Sh. bo‘lmasin: ism va bosh harflar.').warning(),
      ],
    }),
    defineField({ name: 'application', title: 'Talabnoma raqami', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'filed', title: 'Talabnoma sanasi', type: 'date', validation: (r) => r.required() }),
    defineField({
      name: 'registered',
      title: 'Reestrga kiritilgan sana',
      type: 'date',
      validation: (r) => r.required().custom((value, context) => {
        const filed = context.document?.filed as string | undefined
        return !value || !filed || value >= filed ? true : 'Talabnoma sanasidan oldin bo‘la olmaydi.'
      }),
    }),
    defineField({
      name: 'classes',
      title: 'MKTU sinflari',
      type: 'array',
      of: [{ type: 'number', validation: (r) => r.integer().min(1).max(45) }],
      validation: (r) => r.required().min(1).unique(),
    }),
    defineField({ name: 'industry', title: 'Soha', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'logo', title: 'Belgi tasviri (ilovadan)', type: 'image' }),
    defineField({ name: 'order', title: 'Tartib raqami', type: 'number', initialValue: 99 }),
  ],
  preview: { select: { title: 'brand', subtitle: 'number', media: 'logo' } },
})
