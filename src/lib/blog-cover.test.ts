import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { TOPIC_CLUSTERS } from '@/lib/blog-autopilot/topics';
import {
  absoluteBlogImage,
  BLOG_COVER_DIR,
  BLOG_COVER_HEIGHT,
  BLOG_COVER_KEYS,
  BLOG_COVER_VARIANTS,
  BLOG_COVER_WIDTH,
  GENERAL_COVER_KEY,
  getBlogCoverImage,
  getBlogCoverKey,
  normalizeBlogImage,
} from './blog-cover';

const publicFile = (src: string) => join(process.cwd(), 'public', src);

describe('blog cover', () => {
  it('keeps Sanity and local images', () => {
    expect(normalizeBlogImage('https://cdn.sanity.io/images/x/y.jpg')).toBe('https://cdn.sanity.io/images/x/y.jpg');
    expect(normalizeBlogImage('/images/cms/a.webp')).toBe('/images/cms/a.webp');
  });

  it('turns own absolute URLs into local paths (/_next/image rejects them)', () => {
    expect(normalizeBlogImage('https://www.jonbranding.uz/images/cms/og-image.jpeg')).toBe('/images/cms/og-image.jpeg');
    expect(normalizeBlogImage('https://jonbranding.uz/images/cms/og-image.jpeg')).toBe('/images/cms/og-image.jpeg');
  });

  it('drops unknown hosts and protocol-relative URLs', () => {
    expect(normalizeBlogImage('https://evil.example/x.png')).toBeNull();
    expect(normalizeBlogImage('//evil.example/x.png')).toBeNull();
    expect(normalizeBlogImage('')).toBeNull();
  });

  it('has a generated file for every key and variant, and nothing else', () => {
    const expected = BLOG_COVER_KEYS.flatMap((key) =>
      Array.from({ length: BLOG_COVER_VARIANTS }, (_, i) => `${key}-${i + 1}.png`),
    ).sort();
    expect(readdirSync(publicFile(BLOG_COVER_DIR)).sort()).toEqual(expected);
  });

  it('generates covers at the Open Graph size', async () => {
    const meta = await sharp(publicFile(`${BLOG_COVER_DIR}/${GENERAL_COVER_KEY}-1.png`)).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([BLOG_COVER_WIDTH, BLOG_COVER_HEIGHT, 'png']);
  });

  it('gives every autopilot cluster its own symbol', () => {
    const keys = TOPIC_CLUSTERS.map((cluster) => getBlogCoverKey({ relatedService: cluster.serviceHref }));
    expect(keys).not.toContain(GENERAL_COVER_KEY);
    expect(new Set(keys).size).toBe(TOPIC_CLUSTERS.length);
  });

  it('picks an existing file for every autopilot topic and uses several variants per cluster', () => {
    for (const cluster of TOPIC_CLUSTERS) {
      const covers = cluster.seeds.map((title, i) =>
        getBlogCoverImage({ slug: `${cluster.id}-maqola-${i}`, title, relatedService: cluster.serviceHref }),
      );
      for (const cover of covers) expect(existsSync(publicFile(cover)), cover).toBe(true);
      expect(new Set(covers).size, cluster.id).toBeGreaterThan(2);
    }
  });

  it('is stable for a slug and ignores a stored image', () => {
    const post = { slug: 'logotip-nima', title: 'Logotip nima', image: 'https://cdn.sanity.io/images/x/y.jpg' };
    expect(getBlogCoverImage(post)).toBe(getBlogCoverImage({ slug: 'logotip-nima' , title: 'Logotip nima' }));
    expect(getBlogCoverImage(post)).toMatch(/^\/images\/blog-covers\/logo-dizayni-[1-8]\.png$/);
  });

  it('prefers a generated Sanity cover and crops it for sharing', () => {
    const generated = 'https://cdn.sanity.io/images/h6ymmj0v/production/abc-2752x1536.jpg';
    expect(getBlogCoverImage({ slug: 'x', generatedCover: generated })).toBe(generated);
    expect(getBlogCoverImage({ slug: 'x', generatedCover: 'https://evil.example/a.jpg' })).toMatch(/^\/images\/blog-covers\//);
    expect(absoluteBlogImage(generated)).toBe(`${generated}?w=1200&h=630&fit=crop&fm=jpg&q=82`);
  });

  it('falls back to title keywords for posts without relatedService', () => {
    expect(getBlogCoverKey({ title: 'POSM materiallar: vobler, stoper va shelf-talker farqi' })).toBe('posm-materiallar');
    expect(getBlogCoverKey({ title: 'Brendbuk nima' })).toBe('brandbook');
    expect(getBlogCoverKey({ title: 'Xalqaro Patentlash: Madrid Tizimi' })).toBe('patent');
    expect(getBlogCoverKey({ title: 'Telegram Ads qanday ishlaydi' })).toBe('targeting');
    expect(getBlogCoverKey({ title: 'Boshqa mavzu' })).toBe(GENERAL_COVER_KEY);
  });

  it('makes absolute URLs for OG and JSON-LD', () => {
    expect(absoluteBlogImage('/images/cms/a.webp')).toBe('https://www.jonbranding.uz/images/cms/a.webp');
    expect(absoluteBlogImage('https://images.unsplash.com/x.jpg')).toBe('https://images.unsplash.com/x.jpg');
  });
});
