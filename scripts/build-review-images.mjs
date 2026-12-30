// Rebuild with node scripts/build-review-images.mjs. Keep the original frame,
// aspect ratio and focal point. New CMS images keep their own Sanity loader.
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import sharp from 'sharp';

const media = JSON.parse(await readFile('src/data/review-media.json', 'utf8'));
const approved = JSON.parse(await readFile('scripts/lib/reviewed-media-sha256.json', 'utf8'));
const variants = {};
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
await mkdir('public/images/testimonials/small', { recursive: true });

for (const { cover, video } of media) {
  if (!cover?.startsWith('/images/testimonials/') || !approved[cover]) continue;
  const original = await readFile('public' + cover);
  if (digest(original) !== approved[cover]) throw Error('Review the new cover before generating variants: ' + cover);
  const size = video ? 448 : 192;
  const bytes = await sharp(original).rotate().resize({ width: size, withoutEnlargement: true })
    .webp({ quality: 84, effort: 5 }).toBuffer();
  if (original.length - bytes.length < 6000) continue;
  const name = basename(cover, extname(cover));
  const src = `/images/testimonials/small/${name}.${digest(bytes).slice(0, 10)}.webp`;
  await writeFile('public' + src, bytes);
  variants[cover] = { src, variant: video ? 'cover' : 'avatar' };
}

await writeFile('src/lib/review-thumbnails.json', JSON.stringify(variants, null, 2) + '\n');
