// siteSettings (kontaktlar) hujjatini Sanity'ga yozadi — contacts.ts qiymatlari bilan.
// node scripts/migrate-settings-to-sanity.mts            — dry-run (faqat hisobot)
// SANITY_TOKEN=... node scripts/migrate-settings-to-sanity.mts --write
// Idempotent: _id = "siteSettings", createIfNotExists — Studio'da tahrirlangan qiymat ustidan yozilmaydi.
import { createClient } from '@sanity/client';
import { DEFAULT_CONTACTS } from '../src/lib/contacts.ts';

const WRITE = process.argv.includes('--write');
const doc = {
  _id: 'siteSettings',
  _type: 'siteSettings',
  phone: DEFAULT_CONTACTS.phoneE164,
  telegramPersonal: DEFAULT_CONTACTS.telegramContactUrl,
  telegramChannel: DEFAULT_CONTACTS.telegramChannelUrl,
  instagram: DEFAULT_CONTACTS.instagramUrl,
  linkedin: DEFAULT_CONTACTS.linkedinUrl,
};

const token = process.env.SANITY_TOKEN;
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
  perspective: 'raw',
});

// Faqat mavjudlikni tekshiramiz. Qoralama kontaktlari logga chiqmaydi.
const ids = await client.fetch<string[]>(
  '*[_id in $ids]._id', { ids: [doc._id, 'drafts.' + doc._id] },
);
const exists = ids.includes(doc._id);
const draft = ids.includes('drafts.' + doc._id);
console.log({ published: exists, draft: token ? draft : 'unknown', fields: Object.keys(doc).length - 2 });
if (!WRITE) {
  console.log('Dry-run: hech narsa yozilmadi.');
} else if (!token) {
  throw new Error('SANITY_TOKEN yo‘q');
} else if (exists || draft) {
  console.log('Kontaktlar yoki qoralama allaqachon mavjud. O‘zgarish yo‘q.');
} else {
  const res = await client.createIfNotExists(doc);
  console.log('Yozildi/bor edi:', res._id);
}
