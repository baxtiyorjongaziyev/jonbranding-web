import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import bundled from '@/lib/blog-markdown-index.json';
import { locales } from '@/lib/i18n/locale';
import SitemapPage from './page';

// Cloudflare Workers'dagi holat: fayl tizimida src/posts yo'q.
vi.mock('node:fs', async (original) => {
  const real = await original<typeof import('node:fs')>();
  const fail = () => {
    throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
  };
  const mocked = { ...real, readdirSync: fail, readFileSync: fail, existsSync: () => false };
  return { ...mocked, default: mocked };
});
vi.mock('@/sanity/lib/client', async (original) => ({
  ...(await original<object>()),
  sanityFetch: async (query: string) =>
    query.includes('_type == "post"') ? [{ slug: 'faqat-studio-maqolasi', title: 'Studio maqolasi' }] : null,
}));

describe.each(locales)('sitemap page in %s without a filesystem', (lang) => {
  it('lists repository and Studio articles', async () => {
    const html = renderToStaticMarkup(await SitemapPage({ params: Promise.resolve({ lang }) } as never));
    const prefix = lang === 'uz' ? '' : `/${lang}`;
    const links = [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll(`a[href^="${prefix}/blog/"]`)]
      .map((link) => link.getAttribute('href'));

    const repository = (bundled as Record<string, Array<{ slug: string }>>)[lang];
    expect(links).toContain(`${prefix}/blog/faqat-studio-maqolasi`);
    expect(links).toContain(`${prefix}/blog/${repository[0].slug}`);
    expect(links).toHaveLength(repository.length + 1);
  });
});
