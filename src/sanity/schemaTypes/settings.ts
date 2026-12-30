import { defineField, defineType } from 'sanity'
import {
  contactPhone, DEFAULT_CONTACTS, handleFromProfile, instagramProfile, linkedInProfile, telegramProfile,
} from '../../lib/contacts'

export const settings = defineType({
  name: 'siteSettings',
  title: 'Sayt sozlamalari',
  type: 'document',
  fields: [
    defineField({
      name: 'ogImage', title: 'Ulashish rasmi (1200×630)', type: 'image',
      description: 'Sayt havolasi Telegram va ijtimoiy tarmoqlarda ulashilganda chiqadigan rasm. Bo‘sh bo‘lsa, saytdagi logo chiqadi.',
    }),
    defineField({
      name: 'phone', title: 'Telefon raqami', type: 'string', initialValue: DEFAULT_CONTACTS.phoneE164,
      description: 'Faqat agentlikning ommaviy raqamini mamlakat kodi bilan kiriting.',
      validation: rule => rule.custom(value => !value || !!contactPhone(value) || 'Telefon raqamini tekshiring.'),
    }),
    defineField({
      name: 'telegramPersonal', title: 'Telegram · mijoz yozadigan hisob', type: 'url',
      initialValue: DEFAULT_CONTACTS.telegramContactUrl,
      validation: rule => rule.custom((value, context) => {
        if (value && !telegramProfile(value)) return 'Telegram profilining t.me havolasini kiriting.'
        const direct = handleFromProfile(value || DEFAULT_CONTACTS.telegramContactUrl).toLowerCase()
        const channel = context.document?.telegramChannel
        if (direct === DEFAULT_CONTACTS.telegramChannelHandle.toLowerCase()
            || (telegramProfile(channel) && direct === handleFromProfile(channel).toLowerCase())) {
          return 'Mijoz yozishi uchun alohida Telegram hisobini ko‘rsating.'
        }
        return true
      }),
    }),
    defineField({
      name: 'telegramChannel', title: 'Telegram · portfolio kanali', type: 'url',
      initialValue: DEFAULT_CONTACTS.telegramChannelUrl,
      validation: rule => rule.custom(value => !value || telegramProfile(value) || 'Kanalning t.me havolasini kiriting.'),
    }),
    defineField({
      name: 'instagram', title: 'Instagram', type: 'url', initialValue: DEFAULT_CONTACTS.instagramUrl,
      description: 'Profil havolasini kiriting. Saytdagi foydalanuvchi nomi shu havoladan olinadi.',
      validation: rule => rule.custom(value => !value || instagramProfile(value) || 'Instagram profilining havolasini kiriting.'),
    }),
    defineField({
      name: 'linkedin', title: 'Asoschi · LinkedIn', type: 'url',
      validation: rule => rule.custom(value => !value || linkedInProfile(value) || 'LinkedIn shaxsiy profil havolasini kiriting.'),
    }),
    defineField({ name: 'whatsapp', title: 'WhatsApp raqami', type: 'string' }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'address', title: 'Manzil', type: 'string' }),
  ],
  preview: { prepare: () => ({ title: 'Sayt Sozlamalari' }) },
})
