import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import bundled from '@/lib/blog-markdown-index.json';
import { locales } from '@/lib/i18n/locale';
import SitemapPage from './page';

const filesystem = vi.hoisted(() => ({ mode: 'absent' }));
vi.mock('node:fs', async (original) => {
  const real = await original<typeof import('node:fs')>();
  const fail = () => { throw new Error('Filesystem is not implemented'); };
  const mocked = {
    ...real,
    existsSync: () => filesystem.mode === 'exists-throws' ? fail() : filesystem.mode !== 'absent',
    readdirSync: () => filesystem.mode === 'read-throws' ? ['article.md'] : fail(),
    readFileSync: fail,
  };
  return { ...mocked, default: mocked };
});
vi.mock('@/sanity/lib/client', async (original) => ({
  ...(await original<object>()),
  sanityFetch: async (query: string, params: { lang: keyof typeof bundled }) => {
    if (!query.includes('_type == "post"')) return null;
    expect(query).toContain('coalesce(language, "uz") == $lang');
    return [
      { slug: 'faqat-studio-maqolasi', title: 'Studio maqolasi', language: params.lang },
      { slug: bundled[params.lang][0].slug, title: 'Studio override', language: params.lang },
      { slug: null }, {}, { slug: '' }, { slug: '   ' },
    ];
  },
}));

describe.each(locales)('sitemap page in %s without a filesystem', (lang) => {
  it.each(['absent', 'exists-throws', 'readdir-throws', 'read-throws'])(
    'lists exactly every repository and Studio article (%s)', async (mode) => {
      filesystem.mode = mode;
      const html = renderToStaticMarkup(await SitemapPage({ params: Promise.resolve({ lang }) }));
      const prefix = lang === 'uz' ? '' : `/${lang}`;
      const links = [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll(`a[href^="${prefix}/blog/"]`)]
        .map((link) => link.getAttribute('href'));
      const expected = [...bundled[lang].map(post => `${prefix}/blog/${post.slug}`), `${prefix}/blog/faqat-studio-maqolasi`];
      expect(links.sort()).toEqual(expected.sort());
      expect(new Set(links).size).toBe(links.length);
      expect(html).toContain('Studio override');
    },
  );
});
