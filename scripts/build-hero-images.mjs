// Regenerate the checked-in responsive variants with: node scripts/build-hero-images.mjs
// These are the opening slides, including the next slide warmed on load.
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const covers = {
  rashmilk: '/images/cms/portfolio/rashmilk/rashmilk-sut-1.jpg',
  shirona: '/images/cms/portfolio/shirona/Brandbook_Page_44_Outdoor_advertisement.jpeg',
  savod: '/images/cms/portfolio/savod/savod-signage.png',
};

const manifest = {};
await mkdir('public/images/home-slides', { recursive: true });
for (const [name, src] of Object.entries(covers)) {
  const source = sharp('public' + src).rotate();
  const metadata = await source.metadata();
  const variants = {};
  for (const width of [384, 640, 750, 828, 1080, 1200, 1920]) {
    if (width > metadata.width) continue;
    // Leave enough height for both 4:3 and 5:4 object-cover frames.
    const height = metadata.height > metadata.width ? Math.ceil(width * 4 / 5) : undefined;
    const bytes = await source.clone().resize({ width, height, position: 'centre' })
      .webp({ quality: 78, effort: 5 }).toBuffer();
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 10);
    const url = `/images/home-slides/${name}-${width}.${version}.webp`;
    await writeFile('public' + url, bytes);
    variants[width] = url;
  }
  manifest[src] = variants;
}
await writeFile('src/lib/hero-images.json', JSON.stringify(manifest, null, 2) + '\n');
