import type { MetadataRoute } from 'next';
import { fetchPortfolioList } from '@/lib/data/portfolio';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { getAllPostSlugs } from '@/lib/blog-posts';
import { blogAlternateLanguages } from '@/lib/i18n/blog-alternates';
import { solutionPath, solutionSlugs } from '@/lib/solutions/catalog';
import {
  getAvailableLocaleAlternates,
  getLocalizedAbsoluteUrl,
  locales,
  type Locale,
} from '@/lib/i18n/locale';

const BASE_URL = 'https://www.jonbranding.uz';

const staticRoutes = [
  '',
  '/blog',
  '/checklist',
  '/diagnostika',
  '/haqimizda',
  '/aloqa',
  '/privacy',
  '/quiz',
  '/sitemap',
  '/terms',
  '/portfolio',
  '/online-brief',
  '/otzivlar',
  '/narxlar',
  '/xizmatlar',
  '/xizmatlar/neyming',
  '/xizmatlar/logo-dizayni',
  '/xizmatlar/firmenniy-stil',
  '/xizmatlar/qadoq-dizayni',
  '/xizmatlar/car-wrap-design',
  '/xizmatlar/posm-materiallar',
  '/xizmatlar/veb-sayt',
  '/xizmatlar/targeting',
  '/xizmatlar/brandbook',
  '/xizmatlar/patent',
  '/xizmatlar/patent-kalkulyatori',
  ...solutionSlugs.map(solutionPath),
] as const;

function localizedUrl(lang: Locale, route: string) {
  return getLocalizedAbsoluteUrl(BASE_URL, lang, route || '/');
}

function getAlternates(route: string, availableLocales: readonly Locale[] = locales) {
  return { languages: getAvailableLocaleAlternates(BASE_URL, route || '/', availableLocales) };
}

type SanityPostSitemapRecord = {
  slug?: string;
  lang?: string;
  publishedAt?: string;
  updatedAt?: string;
};

async function getBlogEntries(): Promise<MetadataRoute.Sitemap> {
  let posts: SanityPostSitemapRecord[] = [];
  try {
    posts = await sanityFetch<SanityPostSitemapRecord[]>(
      `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)] {
      "slug": slug.current,
      "lang": language,
      publishedAt,
      "updatedAt": _updatedAt
    }`,
      {},
      { tags: [SANITY_TAGS.all, SANITY_TAGS.post] },
    ) ?? [];
  } catch (error) {
    console.error('[sitemap] Failed to fetch Sanity posts:', error);
  }

  const records = new Map<string, { slug: string; lang: Locale; lastModified?: Date }>();
  for (const { slug, lang, publishedAt, updatedAt } of [
    ...getAllPostSlugs().map(record => ({ ...record, publishedAt: undefined, updatedAt: undefined })),
    ...posts,
  ]) {
    if (!slug || !locales.includes(lang as Locale)) continue;
    const locale = lang as Locale;
    const key = localizedUrl(locale, '/blog/' + slug);
    const date = new Date(updatedAt || publishedAt || '');
    const lastModified = records.get(key)?.lastModified;
    records.set(key, {
      slug, lang: locale,
      lastModified: !Number.isNaN(date.getTime()) && (!lastModified || date > lastModified) ? date : lastModified,
    });
  }
  const available = Array.from(records.values());
  return available.map(record => ({
    url: localizedUrl(record.lang, '/blog/' + record.slug),
    lastModified: record.lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
    alternates: { languages: blogAlternateLanguages(BASE_URL, available, record) },
  }));
}

async function getPortfolioEntries(): Promise<MetadataRoute.Sitemap> {
  const projectsBySlug = new Map<string, Set<Locale>>();
  const lastModifiedBySlug = new Map<string, Date>();
  const projectsByLocale = await Promise.all(
    locales.map(async (lang) => [lang, await fetchPortfolioList(lang)] as const),
  );

  projectsByLocale.forEach(([lang, projects]) => {
    projects.forEach((project) => {
      const { slug } = project;
      if (!slug) return;
      const availableLocales = projectsBySlug.get(slug) ?? new Set<Locale>();
      availableLocales.add(lang);
      projectsBySlug.set(slug, availableLocales);

      const { _updatedAt, publishedAt } = project as { _updatedAt?: string; publishedAt?: string };
      const parsed = new Date(_updatedAt || publishedAt || '');
      if (!Number.isNaN(parsed.getTime())) lastModifiedBySlug.set(slug, parsed);
    });
  });

  return Array.from(projectsBySlug.entries()).flatMap(([slug, translatedLocales]) => {
    const availableLocales = locales.filter((lang) => translatedLocales.has(lang));
    const route = `/portfolio/${slug}`;

    return availableLocales.map((lang) => ({
      url: localizedUrl(lang, route),
      lastModified: lastModifiedBySlug.get(slug),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      alternates: getAlternates(route, availableLocales),
    }));
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = staticRoutes.flatMap((route) =>
    locales.map((lang) => ({
      url: localizedUrl(lang, route),
      changeFrequency: 'weekly' as const,
      priority: route === '' ? 1 : 0.8,
      alternates: getAlternates(route),
    })),
  );

  // Faqat o'zbekcha tarjimasi bor sahifalar.
  const localizedStandalonePages = ['/expert-tekshiruv', '/brand-strategy'].flatMap((route) =>
    (['uz', 'ru'] as const).map((lang) => ({
      url: localizedUrl(lang, route),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      alternates: getAlternates(route, ['uz', 'ru']),
    })),
  );
  const uzOnlyPages = ['/pricing/sotuvchi-kartochka'].map((route) => ({
    url: localizedUrl('uz', route),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
    alternates: getAlternates(route, ['uz']),
  }));

  const uniqueBlogEntries = await getBlogEntries();

  return [...staticPages, ...localizedStandalonePages, ...uzOnlyPages, ...uniqueBlogEntries, ...(await getPortfolioEntries())];
}

export const revalidate = 86400;
