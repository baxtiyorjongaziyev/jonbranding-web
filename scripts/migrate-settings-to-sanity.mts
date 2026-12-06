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
};

const token = process.env.SANITY_TOKEN;
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

const existing = await client.fetch(`*[_type == "siteSettings"]{_id, phone, telegramPersonal, telegramChannel, instagram}`);
console.log('Mavjud siteSettings:', JSON.stringify(existing));
console.log('Yoziladigan hujjat:', JSON.stringify(doc));
if (!WRITE) {
  console.log('Dry-run: hech narsa yozilmadi (--write bilan ishga tushiring).');
} else {
  if (!token) throw new Error('SANITY_TOKEN yo\'q');
  const res = await client.createIfNotExists(doc);
  console.log('Yozildi/bor edi:', res._id);
}
