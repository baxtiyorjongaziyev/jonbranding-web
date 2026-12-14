import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TOPIC_CLUSTERS } from '@/lib/blog-autopilot/topics';
import { absoluteBlogImage, DEFAULT_BLOG_COVER, getBlogCoverImage, normalizeBlogImage } from './blog-cover';

const publicFile = (src: string) => existsSync(join(process.cwd(), 'public', src));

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

  it('gives every autopilot cluster an existing local cover', () => {
    for (const cluster of TOPIC_CLUSTERS) {
      const cover = getBlogCoverImage({ image: null, relatedService: cluster.serviceHref });
      expect(cover, cluster.id).not.toBe(DEFAULT_BLOG_COVER);
      expect(publicFile(cover), cover).toBe(true);
    }
    expect(publicFile(DEFAULT_BLOG_COVER)).toBe(true);
  });

  it('falls back to title keywords for posts without relatedService', () => {
    expect(getBlogCoverImage({ title: 'POSM materiallar: vobler, stoper va shelf-talker farqi' })).toBe('/images/cms/corporate-process.webp');
    expect(getBlogCoverImage({ title: 'Brendbuk nima' })).toBe('/images/cms/brandbook-guide.webp');
    expect(getBlogCoverImage({ title: 'Xalqaro Patentlash: Madrid Tizimi' })).toBe('/images/cms/brand-strategy-chart.webp');
    expect(getBlogCoverImage({ title: 'Telegram Ads qanday ishlaydi' })).toBe('/images/cms/targeting-cover.webp');
    expect(getBlogCoverImage({ title: 'Boshqa mavzu' })).toBe(DEFAULT_BLOG_COVER);
  });

  it('makes absolute URLs for OG and JSON-LD', () => {
    expect(absoluteBlogImage('/images/cms/a.webp')).toBe('https://www.jonbranding.uz/images/cms/a.webp');
    expect(absoluteBlogImage('https://cdn.sanity.io/images/x.jpg')).toBe('https://cdn.sanity.io/images/x.jpg');
  });
});
