import { cache, Fragment } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getDictionary, Locale } from '@/lib/dictionaries';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { blogDates } from '@/lib/blog-publication';
import { safeJsonStringify } from '@/lib/security';
import { translatedBlogSlug } from '@/lib/i18n/blog-slugs';
import solutionLabels from '@/locales/solutions/ui.json';
import { getPublishedSection } from '@/lib/data/website-text';
import {
  defaultLocale,
  getLocalizedAbsoluteUrl,
  getLocalizedPath,
  locales,
} from '@/lib/i18n/locale';
import {
  ORGANIZATION_ID,
  SITE_URL,
  WEBSITE_ID,
} from '@/lib/seo';
import {
  getAllPostSlugs,
  getPostData,
} from '@/lib/blog-posts';
import { articleTopic, serviceTopics, topicDestination } from '@/lib/service-topics';
import TopicLinks from '@/components/sections/topic-links';
import NamingChecklist from '@/components/sections/naming-checklist';
import PatentNameMagnet from '@/components/sections/patent-name-magnet';
import PrintCheckMagnet from '@/components/sections/print-check-magnet';
import FreeOffer from '@/components/sections/free-offer';
import { articleMagnet } from '@/lib/article-magnet';
import { splitBlocksAtHeading, splitHtmlAtHeading } from '@/lib/article-split';
import { ArticleBody, InlineText } from '@/components/blog/article-body';
import { BlogAuthorBox } from '@/components/blog/blog-author-box';
import { BlogPostCta } from '@/components/blog/blog-post-cta';
import { PreferredSourcesCard } from '@/components/blog/preferred-sources-card';
import { plainInline } from '@/lib/blog-inline';
import { fetchStaticCovers } from '@/lib/blog-static-covers';
import { absoluteBlogImage, BLOG_COVER_HEIGHT, BLOG_COVER_WIDTH, getBlogCoverImage } from '@/lib/blog-cover';

export const revalidate = 86400;

type Props = { params: Promise<{ lang: string; slug: string }> };

const fetchSanityPost = cache(async (slug: string, lang: Locale) => {
  const query = `*[_type == "post" && !(_id in path("drafts.**")) && slug.current == $slug && language == $lang][0] {
    title, description, "image": image.asset->url, "generatedCover": coverImage.asset->url, ${blogDates}, content, author, keywords,
    sources[]{title, url, publisher},
    faq[]{question, answer}, relatedService
  }`;
  return sanityFetch<any | null>(query, { slug, lang }, { tags: [SANITY_TAGS.all, SANITY_TAGS.post] });
});

export async function generateStaticParams() {
  const query = `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)] { "lang": language, "slug": slug.current }`;
  const markdownSlugs = getAllPostSlugs();
  try {
    const slugs = await sanityFetch<Array<{ lang?: string; slug: string }>>(
      query,
      {},
      { tags: [SANITY_TAGS.all, SANITY_TAGS.post] },
    );
    return Array.from(
      new Map(
        [...markdownSlugs, ...(slugs ?? [])].map((item) => [
          `${item.lang || 'uz'}:${item.slug}`,
          { lang: item.lang || 'uz', slug: item.slug },
        ]),
      ).values(),
    );
  } catch (error) {
    console.error('[blog] Failed to generate static params:', error);
    return markdownSlugs;
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, slug } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;
  let post: any = null;
  try {
    post = await fetchSanityPost(slug, safeLang);
  } catch (error) {
    console.error('[blog] Failed to fetch Sanity metadata:', error);
  }
  if (!post) {
    const markdownPost = await getPostData(safeLang, slug);
    if (markdownPost) {
      post = {
        ...markdownPost,
        generatedCover: (await fetchStaticCovers()).get(slug),
        publishedAt: markdownPost.date,
        updatedAt: markdownPost.date,
      };
    }
  }
  if (!post) return { title: 'Maqola topilmadi' };

  const markdownLocales = getAllPostSlugs()
    .filter((item) => locales.includes(item.lang as Locale) && item.slug === translatedBlogSlug(item.lang, slug))
    .map((item) => item.lang as Locale);
  let sanityLocales: Locale[] = [];
  try {
    sanityLocales = await sanityFetch<Locale[]>(
      `*[_type == "post" && !(_id in path("drafts.**")) && slug.current == $slug && language in $locales].language`,
      { slug, locales },
      { tags: [SANITY_TAGS.all, SANITY_TAGS.post] },
    );
  } catch (error) {
    console.error('[blog] Failed to fetch translated locales:', error);
  }
  const translatedLocales = Array.from(new Set([...markdownLocales, ...sanityLocales]));
  const availableLocales = locales.filter((locale) => translatedLocales.includes(locale));
  const canonical = getLocalizedAbsoluteUrl(SITE_URL, safeLang, `/blog/${slug}`);
  const xDefault = availableLocales.includes(defaultLocale)
    ? defaultLocale
    : safeLang;

  return {
    title: { absolute: `${post.title} | Jon.Branding` },
    description: post.description || post.title,
    authors: [{ name: post.author || 'Baxtiyorjon Gaziyev', url: `${SITE_URL}/haqimizda` }],
    alternates: {
      canonical,
      languages: Object.fromEntries([
        ...availableLocales.map((locale) => [
          locale,
          getLocalizedAbsoluteUrl(SITE_URL, locale, `/blog/${translatedBlogSlug(locale, slug)}`),
        ]),
        ['x-default', getLocalizedAbsoluteUrl(SITE_URL, xDefault, `/blog/${translatedBlogSlug(xDefault, slug)}`)],
      ]),
    },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      url: canonical,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author || 'Baxtiyorjon Gaziyev'],
      images: [{ url: absoluteBlogImage(getBlogCoverImage({ ...post, slug })), width: BLOG_COVER_WIDTH, height: BLOG_COVER_HEIGHT, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description || post.title,
      images: [absoluteBlogImage(getBlogCoverImage({ ...post, slug }))],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
  };
}

export default async function BlogPostPage(props: Props) {
  const { lang, slug } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;

  let post: any = null;
  try {
    post = await fetchSanityPost(slug, safeLang);
  } catch (error) {
    console.error('[blog] Failed to fetch Sanity post:', error);
  }
  if (!post) {
    const markdownPost = await getPostData(safeLang, slug);
    if (markdownPost) {
      post = {
        ...markdownPost,
        generatedCover: (await fetchStaticCovers()).get(slug),
        publishedAt: markdownPost.date,
        updatedAt: markdownPost.date,
        keywords: [],
        sources: [],
      };
    }
  }
  if (!post) notFound();

  const dictionary = await getDictionary(safeLang);
  const canonical = getLocalizedAbsoluteUrl(SITE_URL, safeLang, `/blog/${slug}`);
  const authorIsOrganization = !post.author || /jon[.\s]?branding/i.test(post.author);
  const author = authorIsOrganization
    ? { '@id': ORGANIZATION_ID }
    : {
        '@type': 'Person',
        '@id': `${SITE_URL}/#baxtiyorjon-gaziyev`,
        name: post.author,
        url: getLocalizedAbsoluteUrl(SITE_URL, safeLang, '/haqimizda'),
      };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: safeLang === 'uz' ? 'Bosh sahifa' : safeLang === 'ru' ? 'Главная' : 'Home', item: getLocalizedAbsoluteUrl(SITE_URL, safeLang) },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: getLocalizedAbsoluteUrl(SITE_URL, safeLang, '/blog') },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
    ],
  };

  // Yagona uslubdagi tayyor muqova; OG/Twitter rasmi ham aynan shu fayl (src/lib/blog-cover.ts).
  const coverImage = getBlogCoverImage({ ...post, slug });

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${canonical}#article`,
    headline: post.title,
    description: post.description || post.title,
    image: absoluteBlogImage(coverImage),
    datePublished: post.publishedAt || post.updatedAt,
    dateModified: post.updatedAt || post.publishedAt,
    inLanguage: safeLang,
    keywords: post.keywords,
    author,
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical,
    },
    citation: post.sources?.map((source: { url: string }) => source.url),
  };

  const faqItems: Array<{ question: string; answer: string }> = Array.isArray(post.faq)
    ? post.faq.filter((item: { question?: string; answer?: string }) => item.question && item.answer)
    : [];
  const faqJsonLd = faqItems.length
    ? {
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: plainInline(item.question),
          acceptedAnswer: { '@type': 'Answer', text: plainInline(item.answer) },
        })),
      }
    : null;
  const topic = articleTopic(slug, post.relatedService);
  const serviceLabel = topic ? serviceTopics[topic].label : null;
  const service = topic && serviceLabel ? {
    topic,
    href: topicDestination(topic, safeLang),
    label: dictionary.topicLinks[serviceLabel] ?? dictionary.header[serviceLabel],
  } : undefined;
  // Nom va patent haqidagi maqolalarga "Nomingiz patentdan o'tadimi?", qadoq haqidagilarga "Bosmaxonaga berishdan oldin"
  // chek-listi, brending haqidagilarga bepul diagnostika matn o'rtasida qo'yiladi.
  // Neyming chek-listi bor maqolada esa uning ketidan turadi.
  const hasNamingChecklist = slug === 'kuchli-brend-nomini-tanlash-uchun-7-qoida';
  const magnetKind = articleMagnet({ slug, title: post.title, relatedService: post.relatedService });
  const splitBody = magnetKind !== null && !hasNamingChecklist;
  const tableLayout = slug === 'dokonga-nom-tanlash' ? '[&_table]:my-6 [&_table]:w-full [&_table]:min-w-0 [&_table]:table-fixed [&_th:first-child]:w-[64%] [&_th]:text-left [&_td]:border [&_th]:border [&_td]:p-2 [&_th]:p-2 [&_table]:text-base [&_table]:[overflow-wrap:anywhere]' : undefined;
  const contentParts = post.content
    ? (splitBody ? splitBlocksAtHeading(post.content) : [post.content]).filter((part) => part.length > 0)
    : [];
  const htmlParts = post.htmlContent
    ? (splitBody ? splitHtmlAtHeading(post.htmlContent) : [post.htmlContent]).filter(Boolean)
    : [];
  const magnetInside = contentParts.length > 1 || htmlParts.length > 1;
  const magnet = magnetKind === 'patent'
    ? <PatentNameMagnet lang={safeLang} placement="blog" variant="article" withNaming={hasNamingChecklist} />
    : magnetKind === 'print' ? <PrintCheckMagnet lang={safeLang} placement="blog" variant="article" />
    : magnetKind === 'diagnostics' ? <div className="my-12"><FreeOffer kind="diagnostics" placement="blog" lang={safeLang} /></div> : null;
  const structuredData = faqJsonLd
    ? { '@context': 'https://schema.org', '@graph': [articleJsonLd, faqJsonLd] }
    : articleJsonLd;

  return (
    <div className="min-h-screen bg-white pt-32 pb-24 text-[#0A0B0E] relative overflow-hidden border-b border-slate-100">
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-[130px] pointer-events-none z-0" />
      <script id="json-ld-breadcrumb-post" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonStringify(breadcrumbJsonLd) }} />
      <script id="json-ld-article" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonStringify(structuredData) }} />

      <article className="container mx-auto px-4 max-w-3xl relative z-10">
        <Link href={getLocalizedPath(safeLang, '/blog')} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#0A0B0E] transition-colors mb-8 font-medium">
          ← {safeLang === 'uz' ? 'Blogga qaytish' : safeLang === 'ru' ? 'Назад к блогу' : safeLang === 'zh' ? '返回博客' : 'Back to blog'}
        </Link>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-widest text-slate-400">
          {post.publishedAt && (
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString(safeLang === 'uz' ? 'uz-UZ' : safeLang === 'ru' ? 'ru-RU' : safeLang === 'zh' ? 'zh-CN' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
          )}
          <span aria-hidden="true">·</span>
          <Link href={getLocalizedPath(safeLang, '/haqimizda')} rel="author" className="hover:text-[#0A0B0E] transition-colors">
            {post.author || 'Baxtiyorjon Gaziyev'}
          </Link>
          {post.updatedAt && post.updatedAt !== post.publishedAt && (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={post.updatedAt}>
                {safeLang === 'uz' ? 'Yangilangan' : safeLang === 'ru' ? 'Обновлено' : safeLang === 'zh' ? '更新于' : 'Updated'}{' '}
                {new Date(post.updatedAt).toLocaleDateString(safeLang === 'uz' ? 'uz-UZ' : safeLang === 'ru' ? 'ru-RU' : safeLang === 'zh' ? 'zh-CN' : 'en-US')}
              </time>
            </>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mt-4 mb-6 leading-tight text-[#0A0B0E]">
          {post.title}
        </h1>

        {post.description && (
          <p className="text-lg text-slate-600 mb-10 leading-relaxed">{post.description}</p>
        )}

        {coverImage && (
          <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden mb-12 border border-slate-200 shadow-md">
            <Image src={coverImage} alt={post.title} fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" priority />
          </div>
        )}

        {contentParts.map((part, index) => (
          <Fragment key={index}>
            {index > 0 && magnet}
            <div className={tableLayout}>
              <div className="prose prose-lg max-w-none [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:text-[#0A0B0E] [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-[#0A0B0E] [&_p]:text-slate-700 [&_p]:leading-relaxed [&_p]:mb-4 [&_blockquote]:rounded-xl [&_blockquote]:border [&_blockquote]:border-slate-200 [&_blockquote]:bg-slate-50/70 [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:italic [&_blockquote]:text-slate-700 [&_li]:text-slate-700 [&_strong]:text-[#0A0B0E] [&_a]:text-[#2554FF]">
                <ArticleBody value={part} lang={safeLang} />
              </div>
            </div>
          </Fragment>
        ))}

        {htmlParts.map((part, index) => (
          <Fragment key={index}>
            {index > 0 && magnet}
            <div className={tableLayout}>
              <div
                className="prose prose-lg max-w-none [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#0A0B0E] [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[#0A0B0E] [&_p]:mb-4 [&_p]:leading-relaxed [&_p]:text-slate-700 [&_li]:text-slate-700 [&_strong]:text-[#0A0B0E] [&_a]:text-[#2554FF]"
                dangerouslySetInnerHTML={{ __html: part }}
              />
            </div>
          </Fragment>
        ))}

        {hasNamingChecklist && (
          <>
            <NamingChecklist lang={safeLang} />
            <Link href={getLocalizedPath(safeLang, '/blog/dokonga-nom-tanlash')}
              className="mt-6 flex min-h-12 items-center border-y border-neutral-200 py-4 text-lg font-semibold text-[var(--at-accent)] underline underline-offset-4">
              {(await getPublishedSection(safeLang, 'solutionLabels', solutionLabels[safeLang])).shop}
            </Link>
          </>
        )}

        {!magnetInside && magnet}

        {faqItems.length > 0 && (
          <section className="mt-14 border-t border-slate-200 pt-8" aria-labelledby="article-faq">
            <h2 id="article-faq" className="text-2xl font-bold text-[#0A0B0E]">
              {dictionary.blogPost.faqTitle}
            </h2>
            <dl className="mt-6 space-y-6">
              {faqItems.map((item) => (
                <div key={item.question}>
                  <dt className="font-semibold text-[#0A0B0E]">{plainInline(item.question)}</dt>
                  <dd className="mt-2 leading-relaxed text-slate-700"><InlineText text={item.answer} /></dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {post.sources?.length > 0 && (
          <aside className="mt-14 border-t border-slate-200 pt-8" aria-labelledby="article-sources">
            <h2 id="article-sources" className="text-xl font-bold text-[#0A0B0E]">
              {safeLang === 'uz' ? 'Manbalar' : safeLang === 'ru' ? 'Источники' : safeLang === 'zh' ? '来源' : 'Sources'}
            </h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-600">
              {post.sources.map((source: { title: string; url: string; publisher?: string }) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 text-[#2554FF] hover:underline">
                    {source.title}
                  </a>
                  {source.publisher ? ` — ${source.publisher}` : ''}
                </li>
              ))}
            </ol>
          </aside>
        )}

        <BlogAuthorBox
          lang={safeLang}
          authorName={post.author}
          copy={dictionary.blogPost}
        />

        <BlogPostCta
          lang={safeLang}
          slug={slug}
          title={post.title}
          keywords={post.keywords}
          copy={dictionary.blogPost}
          service={service}
        />

        {topic && <TopicLinks lang={safeLang} topic={topic} currentSlug={slug} />}
        <PreferredSourcesCard lang={safeLang} copy={dictionary.blog} />
      </article>
    </div>
  );
}
