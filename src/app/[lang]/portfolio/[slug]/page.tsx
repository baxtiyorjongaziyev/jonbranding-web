import { Metadata } from 'next';
import { getDictionary } from '@/lib/dictionaries';
import { fetchComparisons } from '@/lib/data/comparisons';
import BeforeAfter from '@/components/sections/before-after';
import { notFound, permanentRedirect } from 'next/navigation';
import { fetchAllPortfolioSlugs, fetchPortfolioBySlug, findSupersedingSlug } from '@/lib/data/portfolio';
import { getLocalizedAbsoluteUrl, getLocalizedPath, locales } from '@/lib/i18n/locale';
import { safeJsonStringify } from '@/lib/security';
import { getPortfolioFallback, PortfolioProject } from '@/lib/portfolio-fallbacks';
import { presentPortfolioProject } from '@/lib/portfolio-presentation';
import PortfolioDetailClient from '@/components/portfolio-detail-client';
import { caseSeoTitle } from '@/lib/case-naming';
import { getPageAlternates, pageTitle, ORGANIZATION_ID, SITE_URL } from '@/lib/seo';

export const revalidate = 86400;

type Props = {
  params: Promise<{ lang: string; slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await fetchAllPortfolioSlugs();
  return locales.flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, slug } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as 'uz' | 'ru' | 'en' | 'zh';

  const project = (await fetchPortfolioBySlug(slug, safeLang)) ?? (getPortfolioFallback(safeLang, slug) as PortfolioProject | null);

  if (!project) {
    return { title: 'Keys topilmadi' };
  }

  return {
    title: pageTitle(caseSeoTitle(project, safeLang)),
    description: project.metaDescription || project.description,
    keywords: project.seoKeywords?.length
      ? project.seoKeywords.join(', ')
      : `${project.client}, brending, keys, dizayn, case study, premium branding`,
    alternates: getPageAlternates(safeLang, `/portfolio/${slug}`),
  };
}

export default async function PortfolioDetailPage(props: Props) {
  const { lang, slug } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as 'uz' | 'ru' | 'en' | 'zh';

  const [dictionary, sanityProject, comparisons] = await Promise.all([
    getDictionary(safeLang).catch(() => getDictionary('uz')),
    fetchPortfolioBySlug(slug, safeLang),
    fetchComparisons(safeLang),
  ]);

  // Shablon keys Sanity'dagi to'liq keys bilan almashtirilgan bo'lsa — eski URL
  // yangisiga doimiy yo'naltiriladi (bitta keys, bitta manzil).
  if (!sanityProject) {
    const supersedingSlug = await findSupersedingSlug(safeLang, slug);
    if (supersedingSlug) {
      permanentRedirect(getLocalizedPath(safeLang, `/portfolio/${supersedingSlug}`));
    }
  }

  // Sanity keysi `fetchPortfolioBySlug` da tayyorlanadi: ikkinchi marta o'tkazilsa, tarjima matni yo'qoladi.
  const fallback = sanityProject ? null : (getPortfolioFallback(safeLang, slug) as PortfolioProject | null);
  const project = sanityProject ?? (fallback && presentPortfolioProject(fallback));

  if (!project) {
    notFound();
  }

  const pairs = comparisons.filter((item) => item.slug === project.slug);
  const { title, client, category, description, body, coverImage, galleryImages, results } = project;

  // Keys Google va AI qidiruvlarga "agentlik bajargan loyiha" sifatida tanilishi uchun.
  const url = getLocalizedAbsoluteUrl(SITE_URL, safeLang, `/portfolio/${slug}`);
  const image = project.coverImage?.startsWith('/') ? `${SITE_URL}${project.coverImage}` : project.coverImage;
  const portfolioLabel = safeLang === 'ru' ? 'Портфолио' : safeLang === 'en' ? 'Portfolio' : safeLang === 'zh' ? '作品集' : 'Portfolio';
  const homeLabel = safeLang === 'ru' ? 'Главная' : safeLang === 'en' ? 'Home' : safeLang === 'zh' ? '首页' : 'Bosh sahifa';
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      '@id': `${url}#case`,
      name: caseSeoTitle(project, safeLang),
      headline: project.title,
      description: project.metaDescription || project.description,
      url,
      inLanguage: safeLang,
      ...(image ? { image } : {}),
      genre: project.categoryLabel,
      keywords: project.seoKeywords?.length ? project.seoKeywords.join(', ') : project.tags?.join(', '),
      creator: { '@id': ORGANIZATION_ID },
      ...(project.client ? { sourceOrganization: { '@type': 'Organization', name: project.client } } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: homeLabel, item: getLocalizedAbsoluteUrl(SITE_URL, safeLang) },
        { '@type': 'ListItem', position: 2, name: portfolioLabel, item: getLocalizedAbsoluteUrl(SITE_URL, safeLang, '/portfolio') },
        { '@type': 'ListItem', position: 3, name: project.title, item: url },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonStringify(jsonLd) }} />
      <PortfolioDetailClient
        key={project.slug}
        project={{ slug: project.slug, title, client, category, description, body, coverImage, galleryImages, results }}
        lang={safeLang}
        dictionary={{ ...dictionary.portfolio, zoom: dictionary.beforeAfter.zoom, close: dictionary.beforeAfter.close }}
      >
        {pairs.length > 0 && (
          <BeforeAfter inProject comparisons={pairs} lang={safeLang} dictionary={dictionary.beforeAfter} />
        )}
      </PortfolioDetailClient>
    </>
  );
}
