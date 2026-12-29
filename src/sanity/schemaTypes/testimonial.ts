import { defineField, defineType } from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial / Mijoz sharhi',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Ism', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'localizedName',
      title: "Ism boshqa tillarda (ixtiyoriy)",
      description: "Bo'sh bo'lsa hamma tilda yuqoridagi Ism ko'rsatiladi.",
      type: 'object',
      fields: [
        defineField({ name: 'ru', title: 'Rus', type: 'string' }),
        defineField({ name: 'en', title: 'Ingliz', type: 'string' }),
        defineField({ name: 'zh', title: 'Xitoy', type: 'string' }),
      ],
    }),
    defineField({ name: 'avatar', title: 'Avatar (initials fallback)', type: 'string' }),
    defineField({ name: 'image', title: 'Rasm', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'imageHint', title: 'Rasm tavsifi', type: 'string' }),
    defineField({ name: 'coverImage', title: 'Muqova', type: 'image', options: { hotspot: true }, description: 'Mijozning saytda ko‘rinadigan rasmi. Bo‘sh qoldirilsa, avvalgi rasm saqlanadi.' }),
    defineField({
      name: 'videoShape', title: 'Video shakli', type: 'string',
      options: { layout: 'radio', list: [{ title: 'Asl format', value: 'portrait' }, { title: 'Aylana video', value: 'round' }] },
    }),
    defineField({ name: 'durationSeconds', title: 'Davomiyligi (soniya)', type: 'number', validation: (rule) => rule.integer().positive() }),
    defineField({ name: 'hidden', title: 'Saytda yashirish', type: 'boolean', initialValue: false }),
    defineField({
      name: 'videoUrl', title: 'Video manzili', type: 'string',
      description: 'Vimeo, Sanity fayli yoki /videos/testimonials/ ichidagi MP4. Yangi faylni pastdan yuklash mumkin.',
      validation: (rule) => rule.regex(/^(?:\/videos\/testimonials\/[a-z0-9-]+\.mp4$|https:\/\/(?:(?:(?:player|www)\.)?vimeo\.com\/|cdn\.sanity\.io\/files\/))/),
    }),
    defineField({ name: 'audioUrl', title: 'Audio URL', type: 'string' }),
    defineField({
      name: 'audioFile',
      title: 'Audio fayl (yuklash)',
      description: 'Yangi ovozli sharh uchun MP3 tavsiya qilinadi. Ayrim brauzerlar Telegram OGG faylini ocha olmaydi.',
      type: 'file',
      options: { accept: 'audio/*' }
    }),
    defineField({
      name: 'videoFile',
      title: 'Video fayl (yuklash)',
      type: 'file',
      options: { accept: 'video/*' }
    }),
    defineField({
      name: 'company',
      title: 'Kompaniya (ko\'p tilli)',
      type: 'object',
      fields: [
        defineField({ name: 'uz', title: 'O\'zbek', type: 'string' }),
        defineField({ name: 'ru', title: 'Rus', type: 'string' }),
        defineField({ name: 'en', title: 'Ingliz', type: 'string' }),
        defineField({ name: 'zh', title: 'Xitoy', type: 'string' }),
      ],
    }),
    defineField({
      name: 'quote',
      title: 'Sharh (ko\'p tilli)',
      type: 'object',
      fields: [
        defineField({ name: 'uz', title: 'O\'zbek', type: 'text' }),
        defineField({ name: 'ru', title: 'Rus', type: 'text' }),
        defineField({ name: 'en', title: 'Ingliz', type: 'text' }),
        defineField({ name: 'zh', title: 'Xitoy', type: 'text' }),
      ],
    }),
    defineField({
      name: 'rating',
      title: 'Reyting (1-5 yulduz)',
      type: 'number',
      initialValue: 5,
      validation: (r) => r.min(1).max(5),
    }),
    defineField({ name: 'order', title: 'Tartib raqami', type: 'number', initialValue: 99 }),
    defineField({ name: 'featured', title: 'Featured', type: 'boolean', initialValue: false }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'company.uz', media: 'image', cover: 'coverImage' },
    prepare: ({ title, subtitle, media, cover }) => ({ title, subtitle, media: cover || media }),
  },
})
