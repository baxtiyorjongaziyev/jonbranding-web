import { Fragment } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getDictionary, Locale } from '@/lib/dictionaries';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { blogDates } from '@/lib/blog-publication';
import { safeJsonStringify } from '@/lib/security';
import {
  getLocalizedAbsoluteUrl,
  getLocalizedPath,
  getLocaleAlternates,
} from '@/lib/i18n/locale';
import { ORGANIZATION_ID, SITE_URL, WEBSITE_ID } from '@/lib/seo';
import { getSortedPostsData } from '@/lib/blog-posts';
import { PreferredSourcesCard } from '@/components/blog/preferred-sources-card';
import FreeOffer from '@/components/sections/free-offer';
import { getBlogCoverImage } from '@/lib/blog-cover';
import { fetchStaticCovers } from '@/lib/blog-static-covers';

export const revalidate = 86400;

const DIAGNOSTIC_AFTER = 4;

type Props = { params: Promise<{ lang: string }> };

const titles = {
  uz: 'Blog | Jon.Branding',
  ru: 'Блог | Jon.Branding',
  en: 'Branding Blog | Jon.Branding',
  zh: '博客 | Jon.Branding'
};
const descs = {
  uz: 'Brending, dizayn va marketing haqida foydali maqolalar. Neyming, logotip, brend strategiyasi va qadoq dizayni bo\'yicha ekspert maslahatlari.',
  ru: 'Полезные статьи и аналитика о брендинге, дизайне и маркетинге. Экспертные советы по неймингу, логотипу, бренд-стратегии и дизайну упаковки.',
  en: 'Actionable articles about branding, naming, logo design and marketing strategy. Expert tips to grow your business with professional brand identity.',
  zh: '关于品牌塑造、命名、标志设计和营销策略的实用文章。通过专业品牌标识发展业务的专家建议。',
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;
  const canonical = getLocalizedAbsoluteUrl(SITE_URL, safeLang, '/blog');
  return {
    title: { absolute: titles[safeLang] },
    description: descs[safeLang],
    alternates: {
      canonical,
      languages: getLocaleAlternates(SITE_URL, '/blog'),
    },
    openGraph: {
      title: titles[safeLang],
      description: descs[safeLang],
      url: canonical,
      images: [{ url: '/images/cms/og-image-v2.jpeg', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: titles[safeLang],
      description: descs[safeLang],
      images: ['/images/cms/og-image-v2.jpeg'],
    },
  };
}

export default async function BlogPage(props: Props) {
  const { lang } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;

  const postsQuery = `*[_type == "post" && !(_id in path("drafts.**")) && language == $lang] | order(publishedAt desc) {
    title,
    "slug": slug.current,
    description,
    "image": image.asset->url,
    "generatedCover": coverImage.asset->url,
    ${blogDates},
    author,
    keywords,
    relatedService
  }`;
  
  let posts: any[] = [];
  try {
    posts = await sanityFetch<any[]>(postsQuery, { lang: safeLang }, { tags: [SANITY_TAGS.all, SANITY_TAGS.post] });
  } catch (error) {
    console.error("Failed to fetch blog posts from Sanity:", error);
  }
  const staticCovers = await fetchStaticCovers();
  const markdownPosts = getSortedPostsData(safeLang).map((post) => ({
    ...post,
    generatedCover: staticCovers.get(post.slug),
    publishedAt: post.date,
    updatedAt: post.date,
  }));
  posts = Array.from(
    new Map(
      [...markdownPosts, ...posts].map((post) => [post.slug, post]),
    ).values(),
  ).sort(
    (a, b) =>
      new Date(b.publishedAt || b.updatedAt || 0).getTime() -
      new Date(a.publishedAt || a.updatedAt || 0).getTime(),
  ).map((post) => ({ ...post, image: getBlogCoverImage(post) }));

  let dictionary;
  try { dictionary = await getDictionary(safeLang); } catch { dictionary = await getDictionary('uz'); }

  const l = {
    uz: { label: 'Blog', title: 'Maqolalar', empty: 'Hozircha maqolalar yo\'q.', back: 'Bosh sahifaga' },
    ru: { label: 'Блог', title: 'Статьи', empty: 'Пока нет статей.', back: 'На главную' },
    en: { label: 'Blog', title: 'Articles', empty: 'No articles yet.', back: 'Homepage' },
    zh: { label: '博客', title: '文章', empty: '暂无文章。', back: '首页' },
  }[safeLang];

  const canonical = getLocalizedAbsoluteUrl(SITE_URL, safeLang, '/blog');
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: safeLang === 'uz' ? 'Bosh sahifa' : safeLang === 'ru' ? 'Главная' : 'Home', item: getLocalizedAbsoluteUrl(SITE_URL, safeLang) },
      { '@type': 'ListItem', position: 2, name: l.title, item: canonical },
    ],
  };
  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${canonical}#blog`,
    url: canonical,
    name: titles[safeLang],
    description: descs[safeLang],
    inLanguage: safeLang,
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      '@id': `${getLocalizedAbsoluteUrl(SITE_URL, safeLang, `/blog/${post.slug}`)}#article`,
      headline: post.title,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: post.author
        ? { '@type': 'Person', name: post.author }
        : { '@id': ORGANIZATION_ID },
      url: getLocalizedAbsoluteUrl(SITE_URL, safeLang, `/blog/${post.slug}`),
    })),
  };

  return (
    <div className="min-h-screen bg-white pt-32 pb-24 text-[#0A0B0E] relative overflow-hidden border-b border-slate-100">
      <script id="json-ld-breadcrumb-blog" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonStringify(breadcrumbJsonLd) }} />
      <script id="json-ld-blog" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonStringify(blogJsonLd) }} />
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-[130px] pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-indigo-500/5 blur-[150px] pointer-events-none z-0" />

      <div className="container mx-auto px-4 max-w-5xl relative z-10">
        <div className="mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-500/20 text-[#2554FF] text-xs font-bold uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2554FF] animate-pulse" />
            {l.label}
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[#0A0B0E]">
            {l.title}
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-600">
            {descs[safeLang]}
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p>{l.empty}</p>
            <Link href={getLocalizedPath(safeLang)} className="mt-4 inline-block text-[#2554FF] hover:underline text-sm font-semibold">
              {l.back} →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {posts.map((post, index) => (
              <Fragment key={post.slug}>
                {/* Ikki qator maqoladan keyin: hali nimani o'qishni tanlamagan odamga. */}
                {index === DIAGNOSTIC_AFTER && (
                  <div className="my-4 sm:col-span-2">
                    <FreeOffer kind="diagnostics" placement="blog_royxati" lang={safeLang} />
                  </div>
                )}
                <Link href={getLocalizedPath(safeLang, `/blog/${post.slug}`)} className="group block">
                  <div className="relative h-56 rounded-2xl overflow-hidden mb-4 border border-slate-200 shadow-sm group-hover:shadow-md transition-shadow">
                    {post.image ? (
                      <Image src={post.image} alt={post.title} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full bg-slate-100" />
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-[#0A0B0E] group-hover:text-[#2554FF] transition-colors mb-2">
                    {post.title}
                  </h3>
                  {post.description && (
                    <p className="text-sm text-slate-600 line-clamp-2">{post.description}</p>
                  )}
                  {post.publishedAt && (
                    <time className="text-xs text-slate-400 mt-2 block font-medium">
                      {new Date(post.publishedAt).toLocaleDateString(safeLang === 'uz' ? 'uz-UZ' : safeLang === 'ru' ? 'ru-RU' : safeLang === 'zh' ? 'zh-CN' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </time>
                  )}
                </Link>
              </Fragment>
            ))}
          </div>
        )}

        <PreferredSourcesCard lang={safeLang} copy={dictionary.blog} />
      </div>
    </div>
  );
}
