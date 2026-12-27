import { describe, expect, it, vi } from 'vitest';
import sitemap from './sitemap';

vi.mock('@/lib/data/portfolio', () => ({ fetchPortfolioList: async () => [] }));
vi.mock('@/sanity/lib/client', () => ({ SANITY_TAGS: { posts: 'posts' }, sanityFetch: async () => [] }));
vi.mock('@/lib/blog-posts', () => ({ getAllPostSlugs: () => [] }));

describe('standalone sitemap locale parity', () => {
  it.each(['brand-strategy', 'expert-tekshiruv'])('includes only UZ and RU canonicals for %s', async (slug) => {
    const entries = await sitemap();
    const uz = `https://www.jonbranding.uz/${slug}`;
    const ru = `https://www.jonbranding.uz/ru/${slug}`;
    const matches = entries.filter((entry) => entry.url.endsWith(`/${slug}`));
    expect(matches.map((entry) => entry.url)).toEqual([uz, ru]);
    for (const entry of matches) {
      expect(entry.alternates?.languages).toEqual({ uz, ru, 'x-default': uz });
    }
  });
});
