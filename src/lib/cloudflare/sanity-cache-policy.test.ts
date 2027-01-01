import { afterEach, describe, expect, it, vi } from 'vitest';
import { client, sanityFetch, SANITY_REVALIDATE_SECONDS } from '@/sanity/lib/client';
import { fetchHomeContent } from '@/lib/data/home';
import { getPublishedText } from '@/lib/data/website-text';
import { fetchPortfolioList, fetchPortfolioBySlug } from '@/lib/data/portfolio';

vi.unmock('@/lib/data/website-text');
afterEach(() => { vi.restoreAllMocks(); });

describe('Sanity daily fallback and immediate webhook tags', () => {
  it('keeps home content cacheable for a day with every dependency tag', async () => {
    const fetch = vi.spyOn(client, 'fetch').mockResolvedValue(null as never);
    await fetchHomeContent();
    expect(fetch).toHaveBeenCalledWith(expect.any(String), {}, {
      next: { revalidate: 86400, tags: ['sanity', 'sanity:home', 'sanity:portfolio', 'sanity:brands', 'sanity:settings'] },
    });
  });

  it.each(['uz', 'ru', 'en', 'zh'] as const)('retains locale-specific text and its webhook tags for %s', async (lang) => {
    const fetch = vi.spyOn(client, 'fetch').mockResolvedValue([] as never);
    await getPublishedText(lang);
    expect(fetch).toHaveBeenCalledWith(expect.any(String), { lang }, {
      next: { revalidate: 86400, tags: ['sanity', 'sanity:text'] },
    });
  });

  it('uses the same daily lifetime for portfolio lists and detail queries', async () => {
    const fetch = vi.spyOn(client, 'fetch').mockResolvedValue([] as never);
    await fetchPortfolioList('uz');
    fetch.mockResolvedValue(null as never);
    await fetchPortfolioBySlug('cache-regression-only', 'uz');
    expect(fetch).toHaveBeenCalledTimes(2);
    for (const call of fetch.mock.calls) {
      expect(call[2]).toEqual({ next: { revalidate: 86400, tags: ['sanity', 'sanity:portfolio'] } });
    }
  });

  it('uses the API origin and preserves explicit no-cache or infinite-cache overrides', async () => {
    expect(client.config().useCdn).toBe(false);
    expect(SANITY_REVALIDATE_SECONDS).toBe(86400);
    const fetch = vi.spyOn(client, 'fetch').mockResolvedValue(null as never);
    await sanityFetch('test-query', {}, { revalidate: 0 });
    expect(fetch).toHaveBeenLastCalledWith('test-query', {}, { next: { revalidate: 0, tags: ['sanity'] } });
    await sanityFetch('test-query', {}, { revalidate: false });
    expect(fetch).toHaveBeenLastCalledWith('test-query', {}, { next: { revalidate: false, tags: ['sanity'] } });
  });
});
