// Kodda turgan kontentni Sanity'ga ko'chiradi (bir martalik): mijoz logotiplari (brand) va mijoz fikrlari (testimonial).
// node scripts/migrate-content-to-sanity.mts            — dry-run (faqat hisobot)
// SANITY_TOKEN=... node scripts/migrate-content-to-sanity.mts --write
// Idempotent: barqaror _id + createIfNotExists; Sanity'da allaqachon bor fikr (ism yoki video bo'yicha) qayta yozilmaydi.
// Kod (static-data.ts) zaxira bo'lib qoladi — Sanity bo'sh bo'lsa sayt undan foydalanadi.
import fs from 'node:fs';
import path from 'node:path';
import { createClient, type SanityClient } from '@sanity/client';
import {
  staticBrands,
  staticTestimonials,
  staticTestimonialsEn,
  staticTestimonialsRu,
  staticTestimonialsZh,
} from '../src/lib/static-data.ts';

const WRITE = process.argv.includes('--write');

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item';

// https://cdn.sanity.io/images/<p>/<d>/<hash>-<w>x<h>.<ext> → mavjud asset'ga havola (qayta yuklamasdan).
export function sanityImageRef(url: string): { _type: 'image'; asset: { _type: 'reference'; _ref: string } } | null {
  const m = url.match(/^https:\/\/cdn\.sanity\.io\/images\/[^/]+\/[^/]+\/([a-f0-9]+)-(\d+x\d+)\.(\w+)/);
  return m ? { _type: 'image', asset: { _type: 'reference', _ref: `image-${m[1]}-${m[2]}-${m[3]}` } } : null;
}

const isLocal = (p?: string) => Boolean(p && p.startsWith('/'));
const publicFile = (p: string) => path.resolve('public', p.replace(/^\//, ''));

// ---------- brand ----------
const brands = staticBrands.map((b, i) => {
  const ref = sanityImageRef(b.logo);
  return {
    _id: `brand-${slug(b.name)}`,
    _type: 'brand',
    name: b.name,
    order: i + 1,
    hiddenInHero: Boolean(b.hiddenInHero),
    ...(ref ? { logo: ref } : { logoUrl: b.logo }),
  };
});

// ---------- testimonial ----------
const langs = { uz: staticTestimonials, ru: staticTestimonialsRu, en: staticTestimonialsEn, zh: staticTestimonialsZh };
const testimonials = staticTestimonials.map((t, i) => {
  const per = (k: 'company' | 'quote') =>
    Object.fromEntries(Object.entries(langs).map(([l, arr]) => [l, (arr[i]?.[k] as string | undefined) ?? '']));
  return {
    src: t,
    doc: {
      _id: `testimonial-${slug(t.name)}`,
      _type: 'testimonial',
      name: t.name,
      localizedName: { ru: langs.ru[i]?.name, en: langs.en[i]?.name, zh: langs.zh[i]?.name },
      avatar: t.avatar,
      imageHint: t.imageHint,
      rating: t.rating ?? 5,
      order: i + 1,
      company: per('company'),
      quote: per('quote'),
      // Mahalliy /videos, /audio yo'llari ham saqlanadi — sayt komponentlari videoUrl/audioUrl'ni o'qiydi.
      ...(t.videoUrl ? { videoUrl: t.videoUrl } : {}),
      ...(t.audioUrl ? { audioUrl: t.audioUrl } : {}),
    } as Record<string, unknown>,
  };
});

const missing: string[] = [];
for (const { src } of testimonials) {
  for (const p of [src.image, src.videoUrl, src.audioUrl]) {
    if (isLocal(p) && !fs.existsSync(publicFile(p!))) missing.push(p!);
  }
}

console.log(`Logotiplar: ${brands.length} (Sanity asset havolasi: ${brands.filter((b) => 'logo' in b).length}, URL: ${brands.filter((b) => 'logoUrl' in b).length})`);
console.log(
  `Mijoz fikrlari: ${testimonials.length} — yuklanadigan fayllar: rasm ${testimonials.filter((t) => isLocal(t.src.image)).length}, ` +
    `video ${testimonials.filter((t) => isLocal(t.src.videoUrl)).length}, audio ${testimonials.filter((t) => isLocal(t.src.audioUrl)).length}`,
);
if (missing.length) console.log(`  topilmagan fayllar: ${missing.join(', ')}`);

if (!WRITE) {
  console.log("Dry-run: Sanity'ga hech narsa yozilmadi. Yozish uchun --write.");
  process.exit(0);
}

const token = process.env.SANITY_TOKEN;
if (!token) throw new Error('SANITY_TOKEN kerak');
const client: SanityClient = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

async function upload(kind: 'image' | 'file', p: string) {
  const asset = await client.assets.upload(kind, fs.createReadStream(publicFile(p)), { filename: path.basename(p) });
  return { _type: kind, asset: { _type: 'reference', _ref: asset._id } };
}

let made = 0;
for (const b of brands) {
  await client.createIfNotExists(b);
  made++;
}
console.log(`Logotiplar yozildi/mavjud: ${made}`);

const existing = await client.fetch<Array<{ name: string; videoUrl?: string }>>(`*[_type == "testimonial"]{ name, videoUrl }`);
const vimeo = (u?: string) => u?.match(/vimeo\.com\/video\/(\d+)/)?.[1];
let created = 0;
let skipped = 0;
for (const { src, doc } of testimonials) {
  const dup = existing.find(
    (e) => e.name.trim().toLowerCase() === src.name.trim().toLowerCase() || (vimeo(e.videoUrl) && vimeo(e.videoUrl) === vimeo(src.videoUrl)),
  );
  if (dup) {
    skipped++;
    console.log(`  o'tkazildi (Sanity'da bor): ${src.name}`);
    continue;
  }
  if (await client.fetch<string | null>(`*[_id == $id][0]._id`, { id: doc._id })) {
    skipped++;
    continue;
  }
  if (src.image) doc.image = sanityImageRef(src.image) ?? (isLocal(src.image) ? await upload('image', src.image) : undefined);
  if (isLocal(src.videoUrl)) doc.videoFile = await upload('file', src.videoUrl!);
  if (isLocal(src.audioUrl)) doc.audioFile = await upload('file', src.audioUrl!);
  await client.createIfNotExists(doc as { _id: string; _type: string });
  created++;
}
console.log(`Mijoz fikrlari yozildi: ${created}, o'tkazildi: ${skipped}`);
