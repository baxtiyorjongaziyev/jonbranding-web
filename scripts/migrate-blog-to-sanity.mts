// src/posts/{lang}/*.md → Sanity `post` hujjatlari (bir martalik ko'chirish).
// Ishga tushirish: node scripts/migrate-blog-to-sanity.mts            (dry-run: faqat hisobot)
//                  SANITY_TOKEN=... node scripts/migrate-blog-to-sanity.mts --write
// Idempotent: _id = md-{lang}-{slug}, createIfNotExists — Studio'da tahrirlangan maqola qayta yozilmaydi.
// GitHub Actions: .github/workflows/migrate-to-sanity.yml (SANITY_TOKEN secret bilan).
import fs from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { createClient } from '@sanity/client';
import { markdownToPortableText } from '../src/lib/blog-autopilot/portable-text.ts';

const WRITE = process.argv.includes('--write');
const root = path.resolve('src/posts');
const LANGS = ['uz', 'ru', 'en', 'zh'] as const;

type Doc = {
  _id: string;
  _type: 'post';
  title: string;
  slug: { _type: 'slug'; current: string };
  language: string;
  description: string;
  author: string;
  publishedAt?: string;
  content: unknown[];
  keywords: string[];
};

function parse(file: string): { data: Record<string, unknown>; body: string } {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!text.startsWith('---')) return { data: {}, body: text };
  const end = text.indexOf('\n---', 3);
  const data = (loadYaml(text.slice(3, end)) ?? {}) as Record<string, unknown>;
  return { data, body: text.slice(end).replace(/^\n---\n?/, '') };
}

const str = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === 'string' ? v.trim() : '');

const docs: Doc[] = [];
const warnings: string[] = [];
for (const lang of LANGS) {
  const dir = path.join(root, lang);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
    const slug = file.slice(0, -3);
    const { data, body } = parse(path.join(dir, file));
    const content = markdownToPortableText(body);
    const date = str(data.date);
    const doc: Doc = {
      _id: `md-${lang}-${slug}`,
      _type: 'post',
      title: str(data.title),
      slug: { _type: 'slug', current: slug },
      language: lang,
      description: str(data.description),
      author: str(data.author) || 'Baxtiyorjon Gaziyev',
      publishedAt: /^\d{4}-\d{2}-\d{2}/.test(date) ? `${date.slice(0, 10)}T09:00:00+05:00` : undefined,
      content,
      keywords: [],
    };
    if (!doc.title) warnings.push(`${lang}/${slug}: sarlavha yo'q`);
    if (doc.description.length < 70) warnings.push(`${lang}/${slug}: tavsif ${doc.description.length} belgi (<70)`);
    if (!content.length) warnings.push(`${lang}/${slug}: matn bo'sh`);
    docs.push(doc);
  }
}

const perLang = Object.fromEntries(LANGS.map((l) => [l, docs.filter((d) => d.language === l).length]));
const blocks = docs.reduce((n, d) => n + d.content.length, 0);
console.log(`Maqolalar: ${docs.length} ${JSON.stringify(perLang)}, bloklar: ${blocks}`);
for (const w of warnings) console.log(`  ogohlantirish: ${w}`);

if (!WRITE) {
  console.log('Dry-run: Sanity\'ga hech narsa yozilmadi. Yozish uchun --write.');
  process.exit(0);
}

const token = process.env.SANITY_TOKEN;
if (!token) throw new Error('SANITY_TOKEN kerak');
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

// Bir xil slug+til Sanity'da (masalan blog avtomati yozgan) allaqachon bo'lsa — tegmaymiz.
const existing = new Set(
  await client.fetch<string[]>(`*[_type == "post" && defined(slug.current)]{ "k": coalesce(language, "uz") + ":" + slug.current }.k`),
);
let created = 0;
let skipped = 0;
for (const doc of docs) {
  const k = `${doc.language}:${doc.slug.current}`;
  if (existing.has(k)) {
    const owner = await client.fetch<string | null>(`*[_type == "post" && slug.current == $s && coalesce(language,"uz") == $l][0]._id`, {
      s: doc.slug.current,
      l: doc.language,
    });
    if (owner !== doc._id) {
      skipped++;
      console.log(`  o'tkazildi (Sanity'da boshqa hujjat bor): ${k} → ${owner}`);
      continue;
    }
  }
  const res = await client.createIfNotExists(doc);
  if (res._rev && res._id === doc._id) created++;
}
console.log(`Yozildi/mavjud: ${created}, o'tkazildi: ${skipped}`);
