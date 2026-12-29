import { defineArrayMember, defineField, defineType } from 'sanity'
import { DUPLICATE_PORTFOLIO_IDS } from '../../lib/portfolio-corrections'
import { homeSections } from '../../lib/home-content'

function picture(name: string, title: string) {
  return defineField({
    name, title, type: 'image',
    options: { accept: 'image/jpeg,image/png,image/webp,image/avif' },
    fields: [defineField({ name: 'originalAsset', type: 'string', hidden: true, readOnly: true })],
  })
}

function film(name: string, title: string) {
  return defineField({
    name, title, type: 'object',
    fields: [
      picture('posterImage', 'Muqova'),
      defineField({ name: 'video', type: 'file', title: 'Yangi video (MP4)', options: { accept: 'video/mp4' } }),
      defineField({
        name: 'file', type: 'string', title: 'Saytdagi video manzili', readOnly: true,
        description: 'Yangi video yuklansa, shu faylning o‘rniga ishlatiladi.',
        validation: rule => rule.regex(/^\/videos\/agency\/[a-z0-9-]+\.mp4$/),
      }),
      defineField({ name: 'seconds', type: 'number', title: 'Davomiyligi (soniya)', validation: rule => rule.integer().positive() }),
    ],
  })
}

const link = () => defineField({
  name: 'project', title: 'Loyiha', type: 'reference', to: [{ type: 'portfolio' }], weak: true,
  options: { filter: '!(_id in $duplicates)', filterParams: { duplicates: DUPLICATE_PORTFOLIO_IDS } },
  validation: rule => rule.required(),
})
const preview = { select: { title: 'project.title', media: 'image' } }

export const homePage = defineType({
  name: 'homePage',
  title: 'Bosh sahifa',
  type: 'document',
  preview: { prepare: () => ({ title: 'Bosh sahifa', subtitle: 'Loyihalar, videolar va bo‘limlar' }) },
  fields: [
    defineField({
      name: 'slides', type: 'array', title: 'Tepadagi loyihalar',
      description: 'Tartibni o‘zgartirish uchun rasmni sudrang. Loyihaning o‘z muqovasi zaxira sifatida ishlaydi.',
      validation: rule => rule.required().min(1).max(12),
      of: [defineArrayMember({
        type: 'object', name: 'heroSlide', title: 'Slayd', preview,
        fields: [
          link(),
          picture('image', 'Asosiy rasm'),
          picture('mobileImage', 'Telefon uchun'),
          picture('detailImage', 'Ikkinchi ko‘rinish'),
        ],
      })],
    }),
    defineField({
      name: 'gallery', type: 'array', title: 'Ishlarimiz',
      description: 'Bosh sahifadagi tartib. Animatsiya sozlamalari loyiha ichida.',
      validation: rule => rule.required().min(1).max(48),
      of: [defineArrayMember({ type: 'object', name: 'galleryItem', title: 'Tanlangan loyiha', preview, fields: [
        link(), picture('image', 'Bosh sahifa muqovasi'),
      ] })],
    }),
    defineField({
      name: 'featuredBrands', type: 'array', title: 'Avval ko‘rsatiladigan mijozlar',
      description: 'Qolgan mijozlar o‘z tartib raqamiga qarab joylashadi.',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'brand' }], weak: true })],
      validation: rule => rule.unique(),
    }),
    film('agencyWide', 'Agentlik videosi · kompyuter 16:9'),
    film('agencyPhone', 'Agentlik videosi · telefon 9:16'),
    film('founder', 'Asoschi videosi · 9:16'),
    defineField({
      name: 'sections', title: 'Bo‘limlar va ularning tartibi', type: 'array',
      description: 'Ro‘yxatdan olingan bo‘lim yashiriladi. Qayta tanlasangiz, yana ko‘rinadi.',
      validation: rule => rule.required().min(1).unique(),
      of: [defineArrayMember({ type: 'string', options: { list: homeSections.map(([value,title]) => ({ value, title })) } })],
      initialValue: homeSections.map(([value]) => value),
    }),
  ],
})
