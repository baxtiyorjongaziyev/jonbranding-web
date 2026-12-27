import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import markdown from '@/lib/blog-markdown-index.json';
import { articleTopic, relatedArticles, serviceTopics, topicDestination } from '@/lib/service-topics';
import TopicLinks from './topic-links';

const fetchPosts = vi.hoisted(() => vi.fn().mockResolvedValue([]));
vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'sanity', post: 'post' }, sanityFetch: fetchPosts,
}));

describe('Service topic navigation', () => {
  it('assigns the local guides to known services in every language', () => {
    for (const lang of locales) {
      for (const post of markdown[lang]) {
        expect(articleTopic(post.slug), post.slug).toBeDefined();
      }
    }
    expect(articleTopic('naming-jarayoni')).toBe('naming');
    expect(articleTopic('dokonga-nom-tanlash')).toBe('naming');
    expect(articleTopic('brend-identifikatsiyasi-nima')).toBe('identity');
    expect(articleTopic('skolko-stoit-patent-2026')).toBe('patent');
    expect(articleTopic('other', 'https://example.org')).toBeUndefined();
    expect(articleTopic('other', serviceTopics.wrap.href)).toBe('wrap');
    expect(topicDestination('strategy', 'ru')).toBe('/brand-strategy');
    expect(topicDestination('strategy', 'en')).toBe('/narxlar#service-brand-strategy');
    expect(topicDestination('patent', 'zh')).toBe('/narxlar#service-trademark-standard');
  });

  it('only links published, distinct, same-language recommendations', () => {
    const results = relatedArticles('naming', 'ru', [
      ...markdown.ru,
      { slug: 'naming-jarayoni', title: 'Нейминг', relatedService: '/xizmatlar/neyming' },
      { slug: '../draft', title: 'Hidden', relatedService: '/xizmatlar/neyming' },
    ], 'kuchli-brend-nomini-tanlash-uchun-7-qoida');
    expect(results).toEqual([
      { label: markdown.ru.find(post => post.slug === 'kompaniya-va-mahsulot-nomi')?.title, href: '/ru/blog/kompaniya-va-mahsulot-nomi' },
      { label: 'Нейминг', href: '/ru/blog/naming-jarayoni' },
    ]);
    expect(relatedArticles('patent', 'ru', markdown.ru)[0].href)
      .toBe('/ru/blog/rukovodstvo-po-registratsii-tovarnogo-znaka');
  });

  it('avoids repeating the shop guide links already present in the page body', () => {
    const shop = 'dokonga-nom-tanlash';
    const rules = 'kuchli-brend-nomini-tanlash-uchun-7-qoida';
    const posts = [shop, rules].map(slug => ({ slug, title: slug }));
    expect(relatedArticles('naming', 'uz', posts).map(a => a.href)).toEqual(['/blog/' + rules]);
    expect(relatedArticles('naming', 'uz', posts, shop)).toEqual([]);
    expect(relatedArticles('naming', 'uz', posts, rules)).toEqual([]);
  });

  it('makes the service hub and the appropriate price or quote reachable', async () => {
    for (const lang of locales) {
      const prefix = lang === 'uz' ? '' : '/' + lang;
      for (const topic of Object.keys(serviceTopics) as Array<keyof typeof serviceTopics>) {
        const html = renderToStaticMarkup(await TopicLinks({ lang, topic }));
        expect(html).toContain('href="' + prefix + '/xizmatlar"');
        expect(html).toContain('href="' + prefix + serviceTopics[topic].price + '"');
        expect(html).not.toMatch(/undefined|href="\/uz\//);
        expect(html).toContain('href="' + prefix + '/aloqa"');
      }
    }
  });

  it('reserves room for a new CMS guide without displacing the main guides', () => {
    const latest = { slug: 'new-guide', title: 'New guide', relatedService: serviceTopics.identity.href };
    const links = relatedArticles('identity', 'uz', [...markdown.uz, latest]);
    expect(links[0].href).toBe('/blog/brend-identifikatsiyasi-nima');
    expect(links.map(link => link.href)).toContain('/blog/new-guide');
  });

  it('keeps the calculator and articles from linking back to themselves', async () => {
    const calc = renderToStaticMarkup(await TopicLinks({ lang: 'uz', topic: 'patent', calculator: true }));
    expect(calc).toContain('href="/xizmatlar/patent"');
    expect(calc).not.toContain('href="/xizmatlar/patent-kalkulyatori"');
    const article = renderToStaticMarkup(await TopicLinks({ lang: 'uz', topic: 'naming', currentSlug: 'naming-jarayoni' }));
    expect(article).toContain('href="/blog/kuchli-brend-nomini-tanlash-uchun-7-qoida"');
    expect(article).not.toContain('href="/blog/naming-jarayoni"');
    expect(article).toContain('href="/narxlar#service-naming"');
  });

  it('links a published comparison and falls back to local guides if Sanity fails', async () => {
    const slug = 'firma-uslubi-va-logotip-farqi-qachon-toliq-stil-kerak';
    fetchPosts.mockResolvedValueOnce([{ title: 'Firma uslubi va logotip farqi', slug }]);
    const html = renderToStaticMarkup(await TopicLinks({ lang: 'uz', topic: 'logo' }));
    expect(html).toContain('href="/blog/' + slug + '"');
    fetchPosts.mockRejectedValueOnce(new Error('offline'));
    const fallback = renderToStaticMarkup(await TopicLinks({ lang: 'uz', topic: 'logo' }));
    expect(fallback).not.toContain(slug);
    expect(fallback).toContain('/blog/kichik-biznes-uchun-logo-xatolari');
  });
});
