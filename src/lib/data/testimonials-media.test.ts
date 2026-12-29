import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { sanityFetch } from '@/sanity/lib/client';
import { fetchTestimonials } from './testimonials';

vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'all', testimonials: 'testimonials' }, sanityFetch: vi.fn(),
}));

describe('published testimonial media', () => {
  it.each(['uz','ru','en','zh'])('includes the four channel posts once for %s, with one joined video', async (lang) => {
    vi.mocked(sanityFetch).mockResolvedValue([]);
    const items = await fetchTestimonials(lang);
    const clips = items.filter((item) => item.videoFileUrl?.includes('sherbek-muborak-davra'));
    expect(clips).toHaveLength(1);
    expect(items.some((item) => item.videoFileUrl?.includes('qadoq-patent'))).toBe(true);
    const written = items.find((item) => item._id === 'mohim-pardalari');
    expect(written?.quote).toBeTruthy();
    expect(written?.image).toBe('');
    for (const item of items) {
      if (item.videoFileUrl?.startsWith('/')) expect(existsSync('public' + item.videoFileUrl)).toBe(true);
    }
  });

  it('prefers the checked local video for existing CMS entries without duplicating them', async () => {
    vi.mocked(sanityFetch).mockResolvedValue([
      { name: 'Sherbek', company: 'Muborak', videoFileUrl: '/videos/testimonials/sherbek-muborak-davra.mp4' },
      { name: 'Den Aroma', company: 'Den Aroma', videoUrl: 'https://player.vimeo.com/video/1141138719?h=fdc64d08aa' },
    ]);
    const items = await fetchTestimonials('uz');
    expect(items.filter((item) => item.name === 'Sherbek')).toHaveLength(1);
    expect(items.find((item) => item.name === 'Den Aroma')?.videoFileUrl).toBe('/videos/testimonials/den-aroma.mp4');
  });
});
