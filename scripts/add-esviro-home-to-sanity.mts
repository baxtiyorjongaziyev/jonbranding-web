// ESVIRO Home (Diamonds Diaz) keysini Sanity `portfolio` ga qo'shadi. Matn egasi tasdiqlagan (2026-12-08).
// node scripts/add-esviro-home-to-sanity.mts            — dry-run
// SANITY_TOKEN=... node scripts/add-esviro-home-to-sanity.mts --write
// Idempotent: _id = portfolio-esviro-home, createIfNotExists; slug bor bo'lsa o'tkaziladi.
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@sanity/client';

const WRITE = process.argv.includes('--write');
const SLUG = 'esviro-home';
const DIR = path.join('scripts', 'data', 'esviro-home');
const COVER = '05_lineup.jpg';
const GALLERY = ['01_lavender.jpg', '02_sage.jpg', '03_nettle.jpg', '04_garlic.jpg', '06_detail_sage.jpg', '07_detail_nettle.jpg', '08_group_float.jpg'];

const BODY: [string, string][] = [
  ['Vazifa', "Rastadagi shampunlarning ko‘pi mevali: olma, qulupnay, mango. Nomini yopsangiz, qaysi biri ekanini ajratolmaysiz. Diamonds Diaz — Toshkentdagi maishiy kimyo zavodi, mahsulotlarini chet elga chiqarishadi. Yangi ESVIRO shampun liniyasi uchun bizga murojaat qilishdi. Ularning sharti bitta edi: mevali bo‘lmasin."],
  ['Yechim', "Bozorni o‘rganib chiqdik va meva o‘rniga noyob o‘simlik hidlarini topdik. Har bir shampunga bitta o‘simlik tanladik: lavanda, shalfey, gazanda va sarimsoq. O‘simlikni surat bilan emas, ingichka chiziqli rasm bilan berdik. Idishni oq qoldirdik, har bir hidni bitta rangli chiziq bilan ajratdik. Etiketka tartibini hammasida bir xil qildik, shunda to‘rttasi bitta oila bo‘lib ko‘rinadi."],
  ['Natija', "Chet el do‘konlari rastasida ham premium ko‘rinadigan ESVIRO liniyasi. Shu tizim asosida 12 ta mahsulot qildik: oq va qora idishli shampunlar, dush geli."],
  ['Jamoa', 'Dizayner: Rahmatulloh. Art-direktor: Baxtiyorjon Gaziyev.'],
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
      const asset = await client.assets.upload('image', fs.createReadStream(path.join(DIR, f)), { filename: `esviro-home-${f}` });
      return { _type: 'image', _key: key(), asset: { _type: 'reference', _ref: asset._id } };
    };
    const { _type, asset } = await upload(COVER);
    const galleryImages = [];
    for (const g of GALLERY) galleryImages.push(await upload(g));
    await client.createIfNotExists({
      _id: `portfolio-${SLUG}`,
      _type: 'portfolio',
      title: 'ESVIRO Home — qadoq dizayni',
      slug: { _type: 'slug', current: SLUG },
      client: 'Diamonds Diaz',
      category: 'packaging',
      industry: 'fmcg',
      city: 'Toshkent',
      tags: ['qadoq dizayni', 'etiketka dizayni', 'shampun', 'eksport'],
      coverImage: { _type, asset },
      galleryImages,
      description: 'Diamonds Diaz eksport uchun ESVIRO shampun liniyasi: meva o‘rniga noyob o‘simlik hidlari — lavanda, shalfey, gazanda va sarimsoq.',
      body: BODY.flatMap(([h, p]) => [block('h3', h), block('normal', p)]),
      publishedAt: new Date().toISOString(),
    });
    console.log(`yozildi: portfolio-${SLUG}`);
  }
}
if (!WRITE) console.log('Dry-run: hech narsa yozilmadi.');
