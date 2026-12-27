import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import BlogPage from './page';

// Sanity'siz ham ro'yxat repodagi maqolalardan yig'iladi.
vi.mock('@/sanity/lib/client', async (original) => ({ ...(await original<object>()), sanityFetch: async () => [] }));

describe.each(locales)('diagnostic on the blog list in %s', (lang) => {
  it('stands once, after the first two rows of articles', async () => {
    const page = new DOMParser().parseFromString(
      renderToStaticMarkup(await BlogPage({ params: Promise.resolve({ lang }) } as never)), 'text/html',
    );
    const offers = page.querySelectorAll('#free-offer');
    expect(offers).toHaveLength(1);
    const prefix = lang === 'uz' ? '' : `/${lang}`;
    expect(offers[0].querySelector('a')?.getAttribute('href')).toBe(`${prefix}/diagnostika?source=free_diagnostics_blog_royxati`);
    const before = [...page.querySelectorAll(`a[href^="${prefix}/blog/"]`)].filter(
      (card) => card.compareDocumentPosition(offers[0]) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(before).toHaveLength(4);
  });
});
