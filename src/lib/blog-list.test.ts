import { beforeEach, describe, expect, it, vi } from 'vitest';
import { evaluate, parse } from 'groq-js';
import { getBlogList } from './blog-list';
import { locales } from './i18n/locale';

const { sanityFetch, getSortedPostsData } = vi.hoisted(() => ({
  sanityFetch: vi.fn(),
  getSortedPostsData: vi.fn(),
}));
vi.mock('@/sanity/lib/client', () => ({ sanityFetch, SANITY_TAGS: { all: 'all', post: 'post' } }));
vi.mock('@/lib/blog-posts', () => ({ getSortedPostsData }));
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));

beforeEach(() => {
  vi.clearAllMocks();
  getSortedPostsData.mockReturnValue([
    { slug: 'repo', title: 'Repository', date: '2026-12-01' },
    { slug: 'shared', title: 'Repository shared', date: '2026-12-02' },
  ]);
});

describe.each(locales)('blog list in %s', (lang) => {
  it('excludes unusable slugs and preserves Studio precedence and date order', async () => {
    sanityFetch.mockResolvedValue([
      { slug: 'shared', title: 'Studio shared', publishedAt: '2026-12-03' },
      { slug: 'studio', title: 'Studio', publishedAt: '2026-12-04' },
      ...[undefined, null, '', '   ', 42].map(slug => ({ slug })),
      null,
    ]);
    const posts = await getBlogList(lang, new Map([['repo', '/cover.webp']]));
    expect(posts.map(post => post.slug)).toEqual(['studio', 'shared', 'repo']);
    expect(posts[1].title).toBe('Studio shared');
    expect(posts[2].generatedCover).toBe('/cover.webp');
    expect(getSortedPostsData).toHaveBeenCalledWith(lang);
  });

  it('evaluates real GROQ: unlabeled posts are Uzbek, missing slugs and drafts are excluded', async () => {
    const dataset = [
      { _type: 'post', _id: 'legacy', slug: { current: 'legacy' } },
      { _type: 'post', _id: 'null-language', language: null, slug: { current: 'null-language' } },
      ...locales.map(language => ({ _type: 'post', _id: language, language, slug: { current: language } })),
      { _type: 'post', _id: 'drafts.draft', language: lang, slug: { current: 'draft' } },
      ...[undefined, null, {}, { current: null }, { current: '' }].map((slug, i) => ({
        _type: 'post', _id: `missing-slug-${i}`, language: lang, slug,
      })),
    ];
    sanityFetch.mockImplementation(async (query, params) => {
      expect(params).toEqual({ lang });
      return (await evaluate(parse(query), { dataset, params })).get();
    });
    const slugs = (await getBlogList(lang)).map(post => post.slug);
    const studio = lang === 'uz' ? ['legacy', 'null-language', 'uz'] : [lang];
    expect(slugs.sort()).toEqual(['repo', 'shared', ...studio].sort());
  });

  it.each(['unavailable', 'empty', 'null'])('keeps repository articles when Sanity is %s', async (state) => {
    if (state === 'unavailable') sanityFetch.mockRejectedValue(new Error('offline'));
    else sanityFetch.mockResolvedValue(state === 'empty' ? [] : null);
    expect((await getBlogList(lang)).map(post => post.slug)).toEqual(['shared', 'repo']);
  });
});
