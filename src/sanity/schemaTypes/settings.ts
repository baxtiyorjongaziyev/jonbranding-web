import { defineField, defineType } from 'sanity'

export const settings = defineType({
  name: 'siteSettings',
  title: 'Sayt Sozlamalari',
  type: 'document',
  fields: [
    defineField({ name: 'phone', title: 'Telefon raqami', type: 'string', initialValue: '+998792000097' }),
    defineField({ name: 'telegramPersonal', title: 'Telegram (shaxsiy)', type: 'url', initialValue: 'https://t.me/baxtiyorjongaziyev' }),
    defineField({ name: 'telegramChannel', title: 'Telegram kanal', type: 'url', initialValue: 'https://t.me/JonBranding' }),
    defineField({ name: 'instagram', title: 'Instagram', type: 'url', initialValue: 'https://www.instagram.com/jon.branding/' }),
    defineField({ name: 'linkedin', title: 'Asoschi · LinkedIn', type: 'url', validation: rule => rule.custom(value => !value || /^https:\/\/(?:www\.)?linkedin\.com\/in\/[a-z0-9_-]+\/?$/i.test(value) || 'LinkedIn shaxsiy profil havolasini kiriting') }),
    defineField({ name: 'whatsapp', title: 'WhatsApp raqami', type: 'string' }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'address', title: 'Manzil', type: 'string' }),
  ],
  preview: { prepare: () => ({ title: 'Sayt Sozlamalari' }) },
})
