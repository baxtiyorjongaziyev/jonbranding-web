// ESVIRO Spa keysining muqovasini 3:2 lineup (4 idish bir qatorda) bilan almashtiradi. Matn va galereya o'zgarmaydi.
// node scripts/update-esviro-spa-cover.mts            — dry-run
// SANITY_TOKEN=... node scripts/update-esviro-spa-cover.mts --write
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@sanity/client';

const WRITE = process.argv.includes('--write');
const ID = 'portfolio-esviro-spa';
const FILE = path.join('scripts', 'data', 'esviro-spa', '06_lineup_wide.jpg');

const token = process.env.SANITY_TOKEN;
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

if (!fs.existsSync(FILE)) throw new Error(`Rasm topilmadi: ${FILE}`);
const doc = await client.fetch<{ _id: string } | null>(`*[_id == $id][0]{_id}`, { id: ID });
if (!doc) throw new Error(`Sanity'da yo'q: ${ID}`);
console.log(`muqova almashtiriladi: ${ID} -> 06_lineup_wide.jpg`);
if (WRITE) {
  if (!token) throw new Error("SANITY_TOKEN yo'q");
  const asset = await client.assets.upload('image', fs.createReadStream(FILE), { filename: 'esviro-spa-06_lineup_wide.jpg' });
  await client.patch(ID).set({ coverImage: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } } }).commit();
  console.log(`yangilandi: ${ID}`);
} else {
  console.log('Dry-run: hech narsa yozilmadi.');
}
