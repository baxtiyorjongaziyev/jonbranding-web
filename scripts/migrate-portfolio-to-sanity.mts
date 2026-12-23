// Faqat kodda (src/lib/portfolio-fallbacks.ts) qolgan keyslarni Sanity `portfolio` ga ko'chiradi.
// node scripts/migrate-portfolio-to-sanity.mts            — dry-run (faqat hisobot)
// SANITY_TOKEN=... node scripts/migrate-portfolio-to-sanity.mts --write
// Idempotent: _id = portfolio-{slug}, createIfNotExists; slug Sanity'da bor bo'lsa o'tkaziladi.
import fs from 'node:fs';
import path from 'node:path';
import { FALLBACK_PORTFOLIO } from '../src/lib/portfolio-fallbacks.ts';
import { WRITE, block, client, findCase, token, uploadImage } from './lib/sanity-portfolio.mts';

const SLUGS = ['diletta'];

const publicFile = (p: string) => path.join('public', p.replace(/^\//, ''));

const upload = (p: string) => uploadImage(publicFile(p), path.basename(p));

for (const slug of SLUGS) {
  const p = FALLBACK_PORTFOLIO.uz.find((x) => x.slug === slug);
  if (!p) throw new Error(`Zaxirada yo'q: ${slug}`);
  const exists = await findCase(slug);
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
