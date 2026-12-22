import { describe, expect, it, vi } from 'vitest';
import sitemap from './sitemap';
import { locales } from '@/lib/i18n/locale';
import { getPortfolioFallback, type PortfolioProject } from '@/lib/portfolio-fallbacks';
import { generateMetadata as qadoq } from './[lang]/xizmatlar/qadoq-dizayni/layout';
import { generateMetadata as naming } from './[lang]/xizmatlar/neyming/layout';
import { generateMetadata as logo } from './[lang]/xizmatlar/logo-dizayni/layout';
import { generateMetadata as identity } from './[lang]/xizmatlar/firmenniy-stil/layout';
import { generateMetadata as brandbook } from './[lang]/xizmatlar/brandbook/layout';
import { generateMetadata as quiz } from './[lang]/quiz/layout';
import { generateMetadata as brief } from './[lang]/online-brief/layout';
import { generateMetadata as strategy } from './[lang]/brand-strategy/page';
import { generateMetadata as expert } from './[lang]/expert-tekshiruv/page';
import { generateMetadata as seller } from './[lang]/pricing/sotuvchi-kartochka/layout';
import { generateMetadata as portfolio } from './[lang]/portfolio/[slug]/page';

vi.mock('@/lib/data/portfolio', () => ({
  fetchPortfolioList: async (lang: string) => getPortfolioFallback(lang) as PortfolioProject[],
  fetchPortfolioBySlug: async () => null,
  fetchAllPortfolioSlugs: async () => [],
  findSupersedingSlug: async () => null,
}));
vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'all', post: 'post' },
  sanityFetch: async () => [],
}));
vi.mock('@/lib/blog-posts', () => ({ getAllPostSlugs: () => [] }));

const BASE = 'https://www.jonbranding.uz';
const url = (lang: string, path: string) => BASE + (lang === 'uz' ? '' : '/' + lang) + path;
const props = (lang: typeof locales[number]) => ({ params: Promise.resolve({ lang }), children: null });

describe('page-level and XML sitemap alternate parity', () => {
  it.each([
    ['/xizmatlar/qadoq-dizayni', qadoq],
    ['/xizmatlar/neyming', naming],
    ['/xizmatlar/logo-dizayni', logo],
    ['/xizmatlar/firmenniy-stil', identity],
    ['/xizmatlar/brandbook', brandbook],
    ['/quiz', quiz],
    ['/online-brief', brief],
  ] as const)('uses the same four translations and x-default for %s', async (path, metadata) => {
    const entries = await sitemap();
    for (const lang of locales) {
      const meta = await metadata(props(lang));
      expect(meta.alternates?.canonical).toBe(url(lang, path));
      const expected = entries.find(entry => entry.url === url(lang, path))?.alternates?.languages;
      expect(expected).toBeDefined();
      expect(meta.alternates?.languages).toEqual(expected);
    }
  });

  it.each([
    ['/brand-strategy', strategy],
    ['/expert-tekshiruv', expert],
  ] as const)('keeps only UZ/RU indexable alternate URLs for %s', async (path, metadata) => {
    const entries = await sitemap();
    for (const lang of ['uz', 'ru'] as const) {
      const meta = await metadata(props(lang));
      expect(meta.alternates?.canonical).toBe(url(lang, path));
      expect(meta.alternates?.languages).toEqual(entries.find(entry => entry.url === url(lang,path))?.alternates?.languages);
    }
    for (const lang of ['en', 'zh'] as const) {
      const meta = await metadata(props(lang));
      expect(meta.robots).toMatchObject({ index: false });
      expect(meta.alternates?.languages).toBeUndefined();
    }
  });

  it('keeps only UZ indexable for the seller page', async () => {
    const entries = await sitemap();
    const path = '/pricing/sotuvchi-kartochka';
    const meta = await seller(props('uz'));
    expect(meta.alternates?.languages).toEqual(entries.find(entry => entry.url === url('uz',path))?.alternates?.languages);
    expect((await seller(props('en'))).alternates?.languages).toBeUndefined();
  });

  it.each(['rashmilk', 'savod'])('does not advertise missing fallback portfolio translations for %s', async (slug) => {
    const entries = await sitemap();
    const path = '/portfolio/' + slug;
    const meta = await portfolio({ params: Promise.resolve({ lang: 'uz', slug }) });
    expect(meta.alternates?.canonical).toBe(url('uz',path));
    expect(meta.alternates?.languages).toEqual(entries.find(entry => entry.url === url('uz', path))?.alternates?.languages);
    for (const lang of ['ru','en','zh']) expect(entries.find(entry => entry.url === url(lang,path))).toBeUndefined();
  });
});
