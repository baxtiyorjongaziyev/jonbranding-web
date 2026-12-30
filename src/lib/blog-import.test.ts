import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ArticleBody } from '@/components/blog/article-body';
import { getPostData } from './blog-posts';
import { getBlogCoverImage } from './blog-cover';
import { missingPosts, publishedArticles } from '../../scripts/lib/published-blog.mts';

const slugs = ['avtomobilni-toliq-yoki-qisman-brendlash', 'dokonga-nom-tanlash', 'kompaniya-va-mahsulot-nomi'];
const articles = publishedArticles.filter(post => slugs.includes(post.slug));
const shop = articles.find(post => post.slug === 'dokonga-nom-tanlash' && post.language === 'uz')!;
const imageUrl = shop.image;
const imageId = 'image-' + imageUrl.split('/').pop()!.replace('.', '-');
const snapshot = {
  posts: [],
  covers: [],
  images: [{ url: imageUrl, _id: imageId }],
};

function contents(html: string) {
  const root = new DOMParser().parseFromString(html, 'text/html');
  const texts = (query: string) => [...root.querySelectorAll(query)].map(el => el.textContent?.trim().replace(/\s+/g, ' '));
  return {
    paragraphs: texts('p, li, h2, h3, h4'),
    cells: texts('th, td'),
    emphasis: texts('strong, em'),
    links: [...root.querySelectorAll('a')].map(a => [a.textContent, a.getAttribute('href')]),
  };
}

describe('published Markdown in Studio', () => {
  it('keeps existing articles and drafts even when their slug or ID is different', () => {
    const posts = [
      { _id: 'drafts.' + articles[0]._id },
      { _id: 'drafts.alternate', slug: articles[1].slug, language: articles[1].language },
      { _id: 'alternate', slug: articles[2].slug, language: articles[2].language },
    ];
    const pending = missingPosts({ ...snapshot, posts }, articles);
    expect(pending.map(p => p._id)).toEqual(articles.slice(3).map(p => p._id));
    const published = pending.map(row => ({ _id: row._id }));
    expect(missingPosts({ ...snapshot, posts: [...posts, ...published] }, articles)).toEqual([]);
  });

  it('retains the published cover and stops when a referenced image is missing', () => {
    const covers = [{ slug: articles[0].slug, asset: imageId }];
    const [generated] = missingPosts({ ...snapshot, covers }, [articles[0]]);
    const [original] = missingPosts(snapshot, [shop]);
    expect(generated.coverImage?.asset._ref).toBe(imageId);
    expect(original.image?.asset._ref).toBe(imageId);
    expect(getBlogCoverImage({ slug: shop.slug, image: imageUrl })).toBe(imageUrl + '?w=1200&auto=format');
    expect(() => missingPosts({ ...snapshot, images: [] }, [shop])).toThrow('Missing published image');
  });

  it.each(articles)('keeps public copy, formatting and links for $language/$slug', async row => {
    const [post] = missingPosts(snapshot, [row]);
    const markdown = await getPostData(row.language, row.slug);
    expect(markdown).toMatchObject({
      author: post.author, description: post.description, title: post.title, date: post.originalDate,
    });
    const rendered = renderToStaticMarkup(createElement(ArticleBody, { value: post.content, lang: row.language }));
    expect(contents(rendered)).toEqual(contents(markdown!.htmlContent!));
  });
});
