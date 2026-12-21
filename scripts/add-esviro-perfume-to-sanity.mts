// ESVIRO Perfume Collection (Diamonds Diaz) keysini Sanity `portfolio` ga qo'shadi. Matn egasi tasdiqlagan (2026-12-21).
// node scripts/add-esviro-perfume-to-sanity.mts            — dry-run
// SANITY_TOKEN=... node scripts/add-esviro-perfume-to-sanity.mts --write
// Idempotent: _id = portfolio-esviro-perfume, createIfNotExists; slug bor bo'lsa o'tkaziladi.
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@sanity/client';

const WRITE = process.argv.includes('--write');
const SLUG = 'esviro-perfume';
const DIR = path.join('scripts', 'data', 'esviro-perfume');
const COVER = '05_lineup.jpg'; // 3:2
const GALLERY = ['01_sandalwood.jpg', '02_for_men.jpg', '03_for_women.jpg', '04_black_seed.jpg'];

const BODY: [string, string][] = [
  ['Vazifa', "ESVIRO liniyasiga hidi bilan ajralib turadigan shampunlar kerak edi. To‘rttasi rastada bir-biridan farq qilib, bitta brend bo‘lib ko‘rinishi lozim edi."],
  ['Yechim', "To‘rttasiga qora idish tanladik. Har bir hidga bitta rang berdik: yashil, ko‘k, pushti, oltin. Hidni ingichka chiziqli rasm bilan ko‘rsatdik. Etiketka tartibini hammasida bir xil qildik."],
  ['Natija', "Hidni rangidan topish oson, to‘rttasi birga bitta oila bo‘lib turadi: Sandalwood, For Men, For Women, Black Seed."],
];

const token = process.env.SANITY_TOKEN;
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

const key = () => Math.random().toString(36).slice(2, 12);
const block = (style: string, text: string) => ({ _type: 'block', _key: key(), style, markDefs: [], children: [{ _type: 'span', _key: key(), text, marks: [] }] });

for (const f of [COVER, ...GALLERY]) if (!fs.existsSync(path.join(DIR, f))) throw new Error(`Rasm topilmadi: ${f}`);

const exists = await client.fetch<string | null>(`*[_type == "portfolio" && slug.current == $slug][0]._id`, { slug: SLUG });
if (exists) {
  console.log(`o'tkazildi (Sanity'da bor): ${SLUG} -> ${exists}`);
} else {
  console.log(`qo'shiladi: ${SLUG} (${1 + GALLERY.length} rasm)`);
  if (WRITE) {
    if (!token) throw new Error("SANITY_TOKEN yo'q");
    const upload = async (f: string) => {
      const asset = await client.assets.upload('image', fs.createReadStream(path.join(DIR, f)), { filename: `esviro-perfume-${f}` });
      return { _type: 'image', _key: key(), asset: { _type: 'reference', _ref: asset._id } };
    };
    const { _type, asset } = await upload(COVER);
    const galleryImages = [];
    for (const g of GALLERY) galleryImages.push(await upload(g));
    await client.createIfNotExists({
      _id: `portfolio-${SLUG}`,
      _type: 'portfolio',
      title: 'ESVIRO Perfume Collection — qadoq dizayni',
      slug: { _type: 'slug', current: SLUG },
      client: 'Diamonds Diaz',
      category: 'packaging',
      industry: 'fmcg',
      city: 'Toshkent',
      tags: ['qadoq dizayni', 'etiketka dizayni', 'shampun'],
      coverImage: { _type, asset },
      galleryImages,
      description: 'Diamonds Diaz uchun ESVIRO Perfume Collection shampun liniyasi: qora idishda to‘rtta hid.',
      body: BODY.flatMap(([h, p]) => [block('h3', h), block('normal', p)]),
      publishedAt: new Date().toISOString(),
    });
    console.log(`yozildi: portfolio-${SLUG}`);
  }
}
if (!WRITE) console.log('Dry-run: hech narsa yozilmadi.');
