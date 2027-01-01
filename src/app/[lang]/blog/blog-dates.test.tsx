// @vitest-environment node
import { renderToReadableStream } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import ArticlePage from './[slug]/page';
import BlogPage from './page';

const { sanityFetch } = vi.hoisted(() => ({
  sanityFetch: vi.fn(async (query: string) => query.includes('[0]') ? null : []),
}));
vi.mock('@/sanity/lib/client', async (original) => ({
  ...(await original<object>()),
  sanityFetch,
}));

// Cloudflare Workers'dagi workerd: o'zbekcha locale ma'lumoti yo'q.
const withoutLocaleData = () => '2026 M12 20';

const expected = {
  uz: '20-dekabr, 2026',
  ru: '20 декабря 2026 г.',
  en: 'December 20, 2026',
  zh: '2026年12月20日',
} as const;

// Sahifada async qismlar bor, shuning uchun oqim tugashi kutiladi.
async function dates(page: React.ReactNode) {
  const stream = await renderToReadableStream(page);
  await stream.allReady;
  const html = (await new Response(stream).text()).replace(/<!-- -->/g, '');
  return [...html.matchAll(/<time[^>]*>([^<]*)<\/time>/g)].map((match) => match[1]);
}

describe.each(Object.entries(expected))('blog dates in %s', (lang, date) => {
  beforeAll(() => {
    vi.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(withoutLocaleData);
  });
  afterAll(() => vi.restoreAllMocks());

  it('on the article page', async () => {
    const page = await ArticlePage({ params: Promise.resolve({ lang, slug: 'dokonga-nom-tanlash' }) } as never);
    expect(sanityFetch).toHaveBeenCalledWith(
      expect.stringContaining('slug.current == $slug && coalesce(language, "uz") == $lang'),
      { lang, slug: 'dokonga-nom-tanlash' },
      expect.anything(),
    );
    expect((await dates(page))[0]).toBe(date);
  });

  it('on the blog list', async () => {
    const page = await BlogPage({ params: Promise.resolve({ lang }) } as never);
    const shown = await dates(page);
    expect(shown).toContain(date);
    expect(shown.join(' ')).not.toContain(' M12 ');
  });
});
