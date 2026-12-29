import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { getImageProps } from 'next/image';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import loader from './hero-image-loader';
import variants from './hero-images.json';
import approved from './hero-cdn-images.json';

describe('home carousel assets', () => {
  it.each(Object.entries({ ...variants, ...approved }))('serves the correct responsive files for %s', async (src, sizes) => {
    const { props } = getImageProps({ src, loader, alt: 'Project', fill: true, sizes: '100vw', quality: 75 });
    for (const width of [640, 750]) {
      expect(props.srcSet).toContain(`${loader({ src, width })} ${width}w`);
    }
    for (const [width, url] of Object.entries(sizes)) {
      expect(loader({ src, width: Number(width) })).toBe(url);
      const bytes = await readFile('public' + url);
      if (Object.hasOwn(approved, src)) {
        const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 10);
        expect(url.endsWith('.' + hash + '.webp')).toBe(true);
      }
      const info = await sharp(bytes).metadata();
      expect(info.format).toBe('webp');
      expect(info.width).toBe(Number(width));
      if (Number(width) <= 750) expect(bytes.length).toBeLessThan(80 * 1024);
    }
  });

  it('retains the regular image service for new cases and unbuilt widths', () => {
    expect(loader({ src: '/new.jpg', width: 640 })).toBe('/_next/image?url=%2Fnew.jpg&w=640&q=75');
    expect(loader({ src: Object.keys(variants)[0], width: 256 })).toMatch(/^\/_next\/image\?/);
  });
});
