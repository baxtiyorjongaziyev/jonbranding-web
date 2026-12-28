import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { ArticleBody, InlineText } from '@/components/blog/article-body';
import { BlogAuthorBox } from '@/components/blog/blog-author-box';
import { plainInline, RAW_HTML, vimeoPlayerUrl } from './blog-inline';

const VIDEO = 'https://player.vimeo.com/video/1141138719?h=fdc64d08aa';
const block = (key: string, text: string, href?: string) => ({
  _type: 'block',
  _key: key,
  style: 'normal',
  markDefs: href ? [{ _key: 'l', _type: 'link', href }] : [],
  children: [{ _type: 'span', _key: `${key}s`, text, marks: href ? ['l'] : [] }],
});

describe('blog inline text', () => {
  it('turns a lone Vimeo link into a player and keeps ordinary links', () => {
    const html = renderToStaticMarkup(
      createElement(ArticleBody, { value: [block('a', 'Mijoz fikri', VIDEO), block('b', 'Sayt', 'https://example.com')] }),
    );
    expect(html).toContain('<iframe src="https://player.vimeo.com/video/1141138719?h=fdc64d08aa&amp;');
    expect(html).toContain('title="Mijoz fikri"');
    expect(html).toContain('<a href="https://example.com"');
    expect(vimeoPlayerUrl('https://player.vimeo.com.evil.uz/video/1')).toBeNull();
  });

  it('does not show leftover HTML as code', () => {
    const html = renderToStaticMarkup(
      createElement(ArticleBody, { value: [block('a', '<script src="https://player.vimeo.com/api/player.js"></script>'), block('b', 'Oddiy matn')] }),
    );
    expect(html).toBe('<p>Oddiy matn</p>');
    expect(RAW_HTML.test('narx < 5 va > 3')).toBe(false);
  });

  it('renders markdown links in FAQ answers and strips them for JSON-LD', () => {
    const answer = 'Narxlar [narxlar](/narxlar) sahifasida, **aniq** yozilgan.';
    const html = renderToStaticMarkup(createElement(InlineText, { text: answer }));
    expect(html).toContain('href="/narxlar"');
    expect(html).not.toMatch(/\]\(|\*\*/);
    expect(plainInline(answer)).toBe('Narxlar narxlar sahifasida, aniq yozilgan.');
    expect(plainInline('[x](javascript:alert)')).toBe('x');
  });

  it('renders structured callouts and comparison tables in ArticleBody', () => {
    const html = renderToStaticMarkup(
      createElement(ArticleBody, {
        lang: 'uz',
        value: [
          {
            _type: 'articleCallout',
            _key: 'c1',
            kind: 'checklist',
            items: ['Nomni tekshiring', '[Narxlar](/narxlar) sahifasini ko‘ring'],
          },
          {
            _type: 'articleTable',
            _key: 't1',
            headers: ['Variant', 'Muddat'],
            rows: [{ _key: 'r1', cells: ['Oddiy', '7 oy'] }],
          },
        ],
      }),
    );
    expect(html).toContain('Tekshiruv ro‘yxati');
    expect(html).toContain('href="/narxlar"');
    expect(html).toContain('<table');
    expect(html).toContain('Oddiy');
    expect(html).toContain('7 oy');
  });

  it('renders BlogAuthorBox with founder portrait and localized /haqimizda link', () => {
    const html = renderToStaticMarkup(
      createElement(BlogAuthorBox, {
        lang: 'uz',
        authorName: 'Baxtiyorjon Gaziyev',
        copy: {
          author: 'Muallif',
          authorRole: 'Jon.Branding asoschisi',
          authorBio: '2018-yildan beri 600+ mijoz bilan ishlaydi.',
          authorAboutLink: 'Agentlik va tajriba haqida',
        },
      }),
    );
    expect(html).toContain('Baxtiyorjon Gaziyev');
    expect(html).toContain('Jon.Branding asoschisi');
    expect(html).toContain('baxtiyorjon.webp');
    expect(html).toContain('href="/haqimizda"');
  });
});
