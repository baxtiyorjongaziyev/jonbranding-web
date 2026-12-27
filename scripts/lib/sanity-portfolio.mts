// Sanity `portfolio` ga keys qo'shadigan skriptlar uchun umumiy qism.
// `--write` va SANITY_TOKEN bo'lmasa hech narsa yozilmaydi (dry-run).
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@sanity/client';

export const WRITE = process.argv.includes('--write');
export const token = process.env.SANITY_TOKEN;
export const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

export const key = () => Math.random().toString(36).slice(2, 12);
export const block = (style: string, text: string) => ({ _type: 'block', _key: key(), style, markDefs: [], children: [{ _type: 'span', _key: key(), text, marks: [] }] });

/** Slug bo'yicha mavjud keysning _id'si (bo'lmasa null). */
export const findCase = (slug: string) =>
  client.fetch<string | null>(`*[_type == "portfolio" && slug.current == $slug][0]._id`, { slug });

export async function uploadImage(file: string, filename: string) {
  const asset = await client.assets.upload('image', fs.createReadStream(file), { filename });
  return { _type: 'image', _key: key(), asset: { _type: 'reference', _ref: asset._id } };
}

export type EsviroCase = {
  slug: string;
  title: string;
  cover: string;
  gallery: string[];
  tags: string[];
  description: string;
  /** [sarlavha, matn] juftliklari */
  body: [string, string][];
};

/**
 * ESVIRO (Diamonds Diaz) keysini qo'shadi. Rasmlar: scripts/data/{slug}/.
 * Idempotent: _id = portfolio-{slug}, createIfNotExists; slug bor bo'lsa o'tkaziladi.
 */
export async function addEsviroCase({ slug, title, cover, gallery, tags, description, body }: EsviroCase): Promise<void> {
  const file = (name: string) => path.join('scripts', 'data', slug, name);
  for (const f of [cover, ...gallery]) if (!fs.existsSync(file(f))) throw new Error(`Rasm topilmadi: ${f}`);

  const exists = await findCase(slug);
  if (exists) {
    console.log(`o'tkazildi (Sanity'da bor): ${slug} -> ${exists}`);
  } else {
    console.log(`qo'shiladi: ${slug} (${1 + gallery.length} rasm)`);
    if (WRITE) {
      if (!token) throw new Error("SANITY_TOKEN yo'q");
      const { _type, asset } = await uploadImage(file(cover), `${slug}-${cover}`);
      const galleryImages = [];
      for (const g of gallery) galleryImages.push(await uploadImage(file(g), `${slug}-${g}`));
      await client.createIfNotExists({
        _id: `portfolio-${slug}`,
        _type: 'portfolio',
        title,
        slug: { _type: 'slug', current: slug },
        client: 'Diamonds Diaz',
        category: 'packaging',
        industry: 'fmcg',
        city: 'Toshkent',
        tags,
        coverImage: { _type, asset },
        galleryImages,
        description,
        body: body.flatMap(([h, p]) => [block('h3', h), block('normal', p)]),
        publishedAt: new Date().toISOString(),
      });
      console.log(`yozildi: portfolio-${slug}`);
    }
  }
  if (!WRITE) console.log('Dry-run: hech narsa yozilmadi.');
}
