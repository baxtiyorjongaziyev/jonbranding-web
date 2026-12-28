import { describe, expect, it } from 'vitest';
import {
  getAllPostSlugs,
  getPostData,
  getSortedPostsData,
  renderBlogMarkdown,
} from './blog-posts';

describe('repository blog posts', () => {
  it('discovers only localized markdown files', () => {
    const slugs = getAllPostSlugs();
    expect(slugs).toContainEqual({
      lang: 'uz',
      slug: 'brending-nima-va-u-biznesga-qanday-yordam-beradi',
    });
    expect(slugs.every((item) => item.slug && item.lang)).toBe(true);
  });

  it('returns valid posts in newest-first order', () => {
    const posts = getSortedPostsData('uz');
    expect(posts.length).toBeGreaterThan(0);
    expect(posts[0]).toEqual(
      expect.objectContaining({
        title: expect.any(String),
        date: expect.any(String),
        source: 'markdown',
      }),
    );
    expect(
      posts.every(
        (post, index) =>
          index === 0 ||
          new Date(posts[index - 1].date).getTime() >= new Date(post.date).getTime(),
      ),
    ).toBe(true);
  });

  it('renders markdown content while dropping embedded raw HTML', async () => {
    const post = await getPostData(
      'uz',
      'brending-nima-va-u-biznesga-qanday-yordam-beradi',
    );
    expect(post?.htmlContent).toContain('<h2>');
    expect(post?.htmlContent).not.toContain('<script');
  });

  it('renders callout blocks and responsive comparison tables in markdown', async () => {
    const html = await renderBlogMarkdown(
      [
        '> [!TIP]',
        '> Logotipni oq-qora ko‘rinishda tekshiring.',
        '',
        '> [!CHECKLIST]',
        '> - Nomni patent bazasida tekshiring',
        '> - Domen bo‘shligini ko‘ring',
        '',
        '| Variant | Muddat |',
        '|---|---|',
        '| Oddiy | 7 oy |',
      ].join('\n'),
      'uz',
    );
    expect(html).toContain('Amaliy maslahat');
    expect(html).toContain('Tekshiruv ro‘yxati');
    expect(html).not.toContain('[!TIP]');
    expect(html).not.toContain('[!CHECKLIST]');
    expect(html).toContain('overflow-x-auto');
    expect(html).toContain('<table');
    expect(html).toContain('7 oy');
  });

  it('rejects traversal paths and unsupported locales safely', async () => {
    expect(getSortedPostsData('../app')).toEqual([]);
    expect(await getPostData('uz', '../../package.json')).toBeNull();
    expect(await getPostData('../', 'package')).toBeNull();
  });
});

describe('article HTML scripts', () => {
  // Edge worker sahifadagi har bir <script> ga CSP nonce qo'yadi. Maqola HTML'i
  // `dangerouslySetInnerHTML` bilan chiqadi, shuning uchun unda skript bo'lmasligi shart.
  it('serves repository posts without scripts, so content never receives the CSP nonce', async () => {
    for (const { lang, slug } of getAllPostSlugs()) {
      const post = await getPostData(lang, slug);
      expect(post?.htmlContent ?? '', `${lang}/${slug}`).not.toMatch(/<script/i);
    }
  });
});
