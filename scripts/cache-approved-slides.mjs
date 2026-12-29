// Store the same WebP responses currently served by Sanity for the two
// published project slides. Run manually if the approved source IDs change.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const { slides } = JSON.parse(await readFile('src/data/home-page.json', 'utf8'));
const files = {};
for (const slide of slides) {
  if (!['shirona', 'rashmilk'].includes(slide.slug)) continue;
  for (const field of ['src', 'detail']) {
    const source = slide[field];
    if (!/^https:\/\/cdn\.sanity\.io\/images\/h6ymmj0v\/production\/[a-f0-9]{40}-\d+x\d+\.jpg$/.test(source)) {
      throw new Error('Unexpected slide asset');
    }
    const maxWidth = Number(source.split('-').at(-1).split('x')[0]);
    const sizes = field === 'src' ? [640, 750, 828, 1080, 1200, 1920] : [256, 384, 640, 750, 828, 1080, 1200];
    const urls = {};
    for (const width of sizes.filter(width => width <= maxWidth)) {
      const response = await fetch(source + '?auto=format&fit=max&w=' + width + '&q=75', {
        headers: { Accept: 'image/webp' }, redirect: 'error', signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error('Sanity response ' + response.status);
      const bytes = Buffer.from(await response.arrayBuffer());
      const meta = await sharp(bytes).metadata();
      if (meta.width !== width || meta.format !== 'webp') throw new Error('Unexpected image dimensions or format');
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 10);
      const url = `/images/home-slides/${slide.slug}-${field}-${width}.${hash}.webp`;
      await writeFile('public' + url, bytes);
      urls[width] = url;
    }
    files[source] = urls;
  }
}
await writeFile('src/lib/hero-cdn-images.json', JSON.stringify(files, null, 2) + '\n');
