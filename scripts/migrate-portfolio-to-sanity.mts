// Faqat kodda (src/lib/portfolio-fallbacks.ts) qolgan keyslarni Sanity `portfolio` ga ko'chiradi.
// node scripts/migrate-portfolio-to-sanity.mts            — dry-run (faqat hisobot)
// SANITY_TOKEN=... node scripts/migrate-portfolio-to-sanity.mts --write
// Idempotent: _id = portfolio-{slug}, createIfNotExists; slug Sanity'da bor bo'lsa o'tkaziladi.
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@sanity/client';
import { FALLBACK_PORTFOLIO } from '../src/lib/portfolio-fallbacks.ts';

const WRITE = process.argv.includes('--write');
const SLUGS = ['beyaz', 'diletta'];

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
const publicFile = (p: string) => path.join('public', p.replace(/^\//, ''));

async function upload(p: string) {
  const asset = await client.assets.upload('image', fs.createReadStream(publicFile(p)), { filename: path.basename(p) });
  return { _type: 'image', _key: key(), asset: { _type: 'reference', _ref: asset._id } };
}

for (const slug of SLUGS) {
  const p = FALLBACK_PORTFOLIO.uz.find((x) => x.slug === slug);
  if (!p) throw new Error(`Zaxirada yo'q: ${slug}`);
  const exists = await client.fetch<string | null>(`*[_type == "portfolio" && slug.current == $slug][0]._id`, { slug });
  if (exists) {
    console.log(`o'tkazildi (Sanity'da bor): ${slug} -> ${exists}`);
    continue;
  }
  for (const img of [p.coverImage, ...(p.galleryImages ?? [])]) {
    if (!fs.existsSync(publicFile(img))) throw new Error(`Rasm topilmadi: ${img}`);
  }
  console.log(`ko'chiriladi: ${slug} — ${p.title} (${1 + (p.galleryImages?.length ?? 0)} rasm)`);
  if (!WRITE) continue;
  if (!token) throw new Error("SANITY_TOKEN yo'q");
  const { _type, asset } = await upload(p.coverImage);
  const gallery = [];
  for (const g of p.galleryImages ?? []) gallery.push(await upload(g));
  await client.createIfNotExists({
    _id: `portfolio-${slug}`,
    _type: 'portfolio',
    title: p.title,
    slug: { _type: 'slug', current: slug },
    client: p.client,
    category: p.category,
    tags: p.tags,
    coverImage: { _type, asset },
    galleryImages: gallery,
    description: p.description,
    body: p.body.flatMap((b) => [block('h3', b.heading), block('normal', b.paragraph)]),
    order: p.order,
    publishedAt: new Date().toISOString(),
  });
  console.log(`yozildi: portfolio-${slug}`);
}
if (!WRITE) console.log('Dry-run: hech narsa yozilmadi.');
