// @vitest-environment node
import { evaluate, parse } from 'groq-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// React cache is request-scoped in the app. Each direct call here represents a fresh server render.
vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  return { ...actual, cache: <T,>(fn: T): T => fn };
});

import { client, SANITY_TAGS } from '@/sanity/lib/client';
import { FALLBACK_PORTFOLIO } from '@/lib/portfolio-fallbacks';
import { DUPLICATE_PORTFOLIO_IDS } from '@/lib/portfolio-corrections';
import Page, { generateMetadata, generateStaticParams } from '@/app/[lang]/portfolio/[slug]/page';
import { fetchPortfolioList, fetchPortfolioBySlug, fetchAllPortfolioSlugs } from './portfolio';

vi.mock('@/components/portfolio-detail-client', () => ({ default: () => null }));
vi.mock('@/lib/dictionaries', () => ({ getDictionary: async () => ({}) }));

// Synthetic documents never leave this process; the real GROQ queries and presentation code run locally.
const initial = {
  _id: 'webhook-regression-only', _type: 'portfolio',
  slug: { current: 'webhook-regression-only' }, title: 'TEST ONLY', client: 'TEST ONLY',
  category: 'logo-design', description: 'TEST description v1', tags: [],
  body: [], publishedAt: '2026-12-01T00:00:00Z',
};
let published: (typeof initial)[] = [];
const languages = ['uz', 'ru', 'en', 'zh'];

beforeEach(() => {
  published = [];
  vi.spyOn(client, 'fetch').mockImplementation(async (query, params, options) => {
    expect(options).toMatchObject({
      useCdn: false, perspective: 'published',
      next: { tags: [SANITY_TAGS.all, SANITY_TAGS.portfolio], revalidate: 21600 },
    });
    return (await evaluate(parse(String(query)), { dataset: published, params })).get();
  });
});
afterEach(() => vi.restoreAllMocks());

describe('portfolio reads after webhook revalidation (fresh render contract)', () => {
  it('shows a newly published document in list and detail for all four locales', async () => {
    expect(await fetchPortfolioBySlug(initial.slug.current, 'uz')).toBeNull();
    published = [initial];
    for (const lang of languages) {
      expect(await fetchPortfolioList(lang)).toEqual(expect.arrayContaining([
        expect.objectContaining({ _id: initial._id, slug: initial.slug.current }),
      ]));
      expect(await fetchPortfolioBySlug(initial.slug.current, lang)).toMatchObject({
        _id: initial._id, description: 'TEST description v1',
      });
    }
  });

  it('reads edited published content in both list and detail without changing the six-hour TTL', async () => {
    published = [initial];
    expect(await fetchPortfolioBySlug(initial.slug.current, 'uz')).toMatchObject({ description: 'TEST description v1' });
    published = [{ ...initial, description: 'TEST description v2' }];
    for (const lang of languages) {
      expect((await fetchPortfolioList(lang)).find((item) => item._id === initial._id))
        .toMatchObject({ description: 'TEST description v2' });
      expect(await fetchPortfolioBySlug(initial.slug.current, lang))
        .toMatchObject({ description: 'TEST description v2' });
    }
  });

  it('removes an unpublished CMS-only document from list and returns null for detail', async () => {
    published = [initial];
    expect(await fetchPortfolioBySlug(initial.slug.current, 'uz')).not.toBeNull();
    published = [];
    for (const lang of languages) {
      expect((await fetchPortfolioList(lang)).some((item) => item._id === initial._id)).toBe(false);
      expect(await fetchPortfolioBySlug(initial.slug.current, lang)).toBeNull();
    }
  });

  it('resolves a changed slug and removes the old CMS-only slug', async () => {
    published = [{ ...initial, slug: { current: 'webhook-regression-renamed' } }];
    expect(await fetchPortfolioBySlug(initial.slug.current, 'uz')).toBeNull();
    expect(await fetchPortfolioBySlug('webhook-regression-renamed', 'uz'))
      .toMatchObject({ _id: initial._id, slug: 'webhook-regression-renamed' });
  });

  it.each(languages)('does not resurrect any archived case in %s after unpublishing', async (lang) => {
    const archived = FALLBACK_PORTFOLIO[lang];
    expect(archived.length).toBeGreaterThan(0);
    published = archived.map(({ slug }) => ({ ...initial, _id: 'cms-' + slug, slug: { current: slug } }));
    expect(await fetchPortfolioList(lang)).toHaveLength(archived.length);
    published = [];
    expect(await fetchPortfolioList(lang)).toEqual([]);
    expect(await generateStaticParams()).toEqual([]);
    for (const { slug } of archived) {
      const props = { params: Promise.resolve({ lang, slug }) };
      expect(await generateMetadata(props)).toEqual({ title: 'Keys topilmadi' });
      await expect(Page(props)).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
    }
  });

  it('redirects a legacy URL only while the exact successor is public', async () => {
    const props = { params: Promise.resolve({ lang: 'ru', slug: 'fidda' }) };
    published = [{ ...initial, slug: { current: 'fidda-by-sevara-kumush-brendi' } }];
    await expect(Page(props)).rejects.toMatchObject({
      digest: expect.stringContaining('/ru/portfolio/fidda-by-sevara-kumush-brendi;308'),
    });
    published = [{ ...initial, slug: { current: 'fidda-unrelated' } }];
    await expect(Page(props)).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
    expect(await fetchAllPortfolioSlugs()).toEqual(['fidda-unrelated']);
  });

  it('does not expose remaining drafts, release versions, duplicate records or slugless probes', async () => {
    published = [
      ...['drafts.project', 'versions.release.project', DUPLICATE_PORTFOLIO_IDS[0]]
        .map((_id) => ({ ...initial, _id })),
      { ...initial, slug: { current: '' } },
    ];
    expect(await fetchPortfolioList('uz')).toEqual([]);
    expect(await fetchAllPortfolioSlugs()).toEqual([]);
    expect(await fetchPortfolioBySlug(initial.slug.current, 'uz')).toBeNull();
  });

  it('does not turn an outage into a synthetic catalog or a cached not-found result', async () => {
    vi.mocked(client.fetch).mockRejectedValue(new Error('temporarily unavailable'));
    await expect(fetchPortfolioList('uz')).rejects.toThrow('temporarily unavailable');
    await expect(fetchPortfolioBySlug('boyarin', 'uz')).rejects.toThrow('temporarily unavailable');
  });
});
