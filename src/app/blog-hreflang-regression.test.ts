import { describe, expect, it, vi } from 'vitest';
import sitemap from './sitemap';
import { getAllPostSlugs } from '@/lib/blog-posts';
import { translatedBlogSlug } from '@/lib/i18n/blog-slugs';

const fixture = vi.hoisted(() => ({ posts: [] as Array<{ lang: string; slug: string; updatedAt?: string }> }));
vi.mock('@/lib/data/portfolio', () => ({ fetchPortfolioList: async () => [] }));
vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'all', post: 'post' },
  sanityFetch: async (query: string, params: { slug?: string; lang?: string; slugs?: string[] } = {}) => {
    if (query.includes('[0]')) {
      return fixture.posts.find(row => row.slug === params.slug && row.lang === params.lang)
        ? { title: 'Fixture article', description: 'Fixture' } : null;
    }
    if (query.includes('slug.current in $slugs')) {
      return fixture.posts.filter(row => params.slugs?.includes(row.slug));
    }
    return fixture.posts;
  },
}));

const BASE = 'https://www.jonbranding.uz';
const families = [
  ['brendni-ogrilikdan-himoya-qilish', 'zaschita-brenda-ot-krazhi-2026', 'how-to-protect-brand-from-theft-2026'],
  ['logotipni-patentlash-kechiktirib-bolmaydi-2026', 'registraciya-logotipa-kak-tovarnogo-znaka-2026', 'logo-trademark-registration-why-cant-wait-2026'],
  ['patentlash-narxi-qancha-2026', 'skolko-stoit-patent-2026', 'how-much-does-patent-cost-2026'],
  ['tezkor-patentlash-10-kunda-2026', 'uskorennaya-registraciya-tovarnogo-znaka-2026', 'expedited-trademark-registration-2026'],
  ['tovar-belgisini-royxatdan-otkazish-qollanma', 'rukovodstvo-po-registratsii-tovarnogo-znaka', 'trademark-registration-guide-uzbekistan-2026'],
  ['xalqaro-patentlash-madrid-tizimi-2026', 'mezhdunarodnaya-registraciya-madrid-2026', 'international-trademark-madrid-system-2026'],
] as const;
const languages = ['uz', 'ru', 'en', 'zh'] as const;
const route = (lang: string, slug: string) => BASE + (lang === 'uz' ? '' : '/' + lang) + '/blog/' + slug;
function expectedFamily([uz, ru, en]: readonly [string, string, string]) {
  return { uz: route('uz', uz), ru: route('ru', ru), en: route('en', en), zh: route('zh', en), 'x-default': route('uz', uz) };
}

describe('translated blog sitemap reciprocal hreflang', () => {
  it.each(families)('connects all four real article locales for %s', async (uzSlug, ruSlug, enSlug) => {
    const slugs = [uzSlug, ruSlug, enSlug, enSlug];
    const expected = expectedFamily([uzSlug, ruSlug, enSlug]);
    const entries = await sitemap();
    for (const [i, lang] of languages.entries()) {
      expect(getAllPostSlugs()).toContainEqual({ lang, slug: slugs[i] });
      const matches = entries.filter(entry => entry.url === expected[lang]);
      expect(matches).toHaveLength(1);
      expect(matches[0].alternates?.languages).toEqual(expected);
    }
  });

  it('unifies CMS and markdown language sets instead of replacing the same URL with a partial set', async () => {
    const slug = 'patentlash-narxi-qancha-2026';
    fixture.posts = [{ lang: 'uz', slug, updatedAt: '2026-12-21T00:00:00Z' }];
    try {
      const entries = await sitemap();
      const expected = expectedFamily(families[2]);
      for (const lang of languages) {
        expect(entries.filter(entry => entry.url === expected[lang])).toHaveLength(1);
        expect(entries.find(entry => entry.url === expected[lang])?.alternates?.languages).toEqual(expected);
      }
      expect(entries.find(entry => entry.url === expected.uz)?.lastModified).toEqual(new Date('2026-12-21T00:00:00Z'));
    } finally { fixture.posts = []; }
  });
});

it('shares one deterministic x-default even when only non-UZ translations exist', async () => {
  const slug = 'test-only-sanity-locales';
  fixture.posts = [{ lang: 'zh', slug }, { lang: 'en', slug }];
  try {
    const entries = await sitemap();
    const en = BASE + '/en/blog/' + slug;
    const zh = BASE + '/zh/blog/' + slug;
    for (const url of [en, zh]) {
      expect(entries.find(entry => entry.url === url)?.alternates?.languages)
        .toEqual({ en, zh, 'x-default': en });
    }
    expect(entries.find(entry => entry.url === BASE + '/blog/' + slug)).toBeUndefined();
  } finally { fixture.posts = []; }
});

it('matches all 24 real article metadata to sitemap, self canonical and language switches', async () => {
  const { generateMetadata } = await import('@/app/[lang]/blog/[slug]/page');
  const { switchLocalePath } = await import('@/lib/i18n/locale');
  const entries = await sitemap();
  for (const family of families) {
    const [uz, ru, en] = family;
    const slugs = [uz, ru, en, en];
    const expected = expectedFamily(family);
    for (const [i, lang] of languages.entries()) {
      const localSlug = slugs[i];
      const url = expected[lang];
      const metadata = await generateMetadata({ params: Promise.resolve({ lang, slug: localSlug }) });
      expect(metadata.alternates?.canonical).toBe(url);
      expect(metadata.alternates?.languages).toEqual(expected);
      expect(metadata.alternates?.languages).toEqual(entries.find(entry => entry.url === url)?.alternates?.languages);
      for (const [j, target] of languages.entries()) {
        expect(translatedBlogSlug(target, localSlug)).toBe(slugs[j]);
        expect(BASE + switchLocalePath(target, url.slice(BASE.length))).toBe(expected[target]);
      }
    }
  }
});

it('keeps an unexpected published alias separate, never repeats a language', async () => {
  const { generateMetadata } = await import('@/app/[lang]/blog/[slug]/page');
  const slug = 'patentlash-narxi-qancha-2026';
  fixture.posts = [{ lang: 'ru', slug }];
  try {
    const entries = await sitemap();
    const expected = expectedFamily(families[2]);
    const unexpected = route('ru', slug);
    for (const lang of languages) {
      const localSlug = translatedBlogSlug(lang, slug);
      const metadata = await generateMetadata({ params: Promise.resolve({ lang, slug: localSlug }) });
      expect(metadata.alternates?.languages).toEqual(expected);
    }
    const aliasMetadata = await generateMetadata({ params: Promise.resolve({ lang: 'ru', slug }) });
    expect(aliasMetadata.alternates?.canonical).toBe(unexpected);
    expect(aliasMetadata.alternates?.languages).toEqual({ ru: unexpected, 'x-default': unexpected });
    expect(entries.find(entry => entry.url === unexpected)?.alternates?.languages).toEqual(aliasMetadata.alternates?.languages);
  } finally { fixture.posts = []; }
});

it('keeps the real four-language shop-name guide as the control group', async () => {
  const { generateMetadata } = await import('@/app/[lang]/blog/[slug]/page');
  const slug = 'dokonga-nom-tanlash';
  const expected = { uz: route('uz', slug), ru: route('ru', slug), en: route('en', slug), zh: route('zh', slug), 'x-default': route('uz', slug) };
  const entries = await sitemap();
  for (const lang of languages) {
    const metadata = await generateMetadata({ params: Promise.resolve({ lang, slug }) });
    expect(metadata.alternates?.canonical).toBe(expected[lang]);
    expect(metadata.alternates?.languages).toEqual(expected);
    expect(entries.find(entry => entry.url === expected[lang])?.alternates?.languages).toEqual(expected);
  }
});

it('keeps the 16 solution paths introduced by PR #516 canonical and reciprocal', async () => {
  const { generateMetadata } = await import('@/app/[lang]/xizmatlar/[solution]/page');
  const { solutionPath, solutionSlugs } = await import('@/lib/solutions/catalog');
  const { locales } = await import('@/lib/i18n/locale');
  const entries = await sitemap();
  expect(solutionSlugs).toHaveLength(4);
  for (const solution of solutionSlugs) {
    for (const lang of locales) {
      const path = solutionPath(solution);
      const canonical = BASE + (lang === 'uz' ? '' : '/' + lang) + path;
      const metadata = await generateMetadata({ params: Promise.resolve({ lang, solution }) });
      expect(metadata.alternates?.canonical).toBe(canonical);
      expect(metadata.alternates?.languages).toEqual(entries.find(entry => entry.url === canonical)?.alternates?.languages);
    }
  }
});
