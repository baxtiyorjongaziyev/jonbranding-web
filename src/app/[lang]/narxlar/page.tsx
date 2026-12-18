import { isPricingWork } from './pricing-work';
import type { Metadata } from 'next';
import Script from 'next/script';
import { getDictionary, type Locale } from '@/lib/dictionaries';
import { getLocalizedAbsoluteUrl, getLocaleAlternates } from '@/lib/i18n/locale';
import { safeJsonStringify } from '@/lib/security';
import { fetchPortfolioList } from '@/lib/data/portfolio';
import NarxlarClient from './narxlar-client';
import type { ServiceCase } from './narxlar-client';

const BASE_URL = 'https://www.jonbranding.uz';
const VALID_LOCALES: Locale[] = ['uz', 'ru', 'en', 'zh'];

export const revalidate = 86400;

const TITLES: Record<Locale, string> = {
  uz: 'Narxlar — Baxtiyor Gaziyev',
  ru: 'Цены на брендинг — Бахтиёр Газиев',
  en: 'Branding Pricing — Bakhtiyor Gaziyev',
  zh: '品牌服务价格 — 巴赫蒂约尔·加齐耶夫',
};

const DESCRIPTIONS: Record<Locale, string> = {
  uz: 'Branding xizmatlari narxlari: naming, logo, visual identity, brandbook, packaging, patent. Paketlar 22 mln so‘mdan.',
  ru: 'Цены на услуги брендинга: нейминг, логотип, фирменный стиль, брендбук, упаковка, патент. Пакеты от 22 млн сум.',
  en: 'Branding service prices: naming, logo design, visual identity, brandbook, packaging, patent. Packages from 22M UZS.',
  zh: '品牌服务价格：命名、标志设计、视觉识别、品牌手册、包装设计、商标。套餐 2200 万苏姆起。',
};

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const safeLang = VALID_LOCALES.includes(lang) ? lang : 'uz';
  const title = TITLES[safeLang] || TITLES.uz;
  const description = DESCRIPTIONS[safeLang] || DESCRIPTIONS.uz;
  return {
    title,
    description,
    alternates: {
      canonical: getLocalizedAbsoluteUrl(BASE_URL, safeLang, '/narxlar'),
      languages: getLocaleAlternates(BASE_URL, '/narxlar'),
    },
    openGraph: {
      title,
      description,
      url: getLocalizedAbsoluteUrl(BASE_URL, safeLang, '/narxlar'),
      siteName: 'Jon.Branding',
    },
  };
}

const breadcrumbLabels = {
  uz: { home: 'Bosh sahifa', prices: 'Narxlar' },
  ru: { home: 'Главная', prices: 'Цены' },
};

const TariflarPage = async (props: { params: Promise<{ lang: Locale }> }) => {
  const { lang } = await props.params;
  const safeLang = VALID_LOCALES.includes(lang) ? lang : 'uz';

  const [portfolio, dictionary] = await Promise.all([fetchPortfolioList(safeLang), getDictionary(safeLang)]);

  const projects = portfolio.filter(isPricingWork);
  // Pin the storefront and milk carton even if the CMS gallery is reordered.
  const frames: Record<string, string> = { shirona: '72d13e2a83', rashmilk: '1b016ca00c' };
  const cases: ServiceCase[] = projects
    .filter((project) => project.coverImage)
    .map((project) => ({
      slug: project.slug,
      title: project.title,
      client: project.client || project.title,
      category: project.category,
      categoryLabel: project.categoryLabel || '',
      coverImage:
        project.galleryImages?.find((url) => url?.includes('/' + frames[project.slug])) ?? project.coverImage,
      sirokImage:
        project.slug === 'rashmilk'
          ? project.galleryImages?.find((url) => url?.includes('/f11cf7d2f4'))
          : undefined,
      result: project.results?.[0],
    }));

  const showcaseCategories = ['brandbook', 'brand-strategy', 'corporate-style'];
  const showcase: string[] = Array.from(
    new Set(
      projects
        .filter((project) => showcaseCategories.includes(project.category))
        .flatMap((project) => [...(project.galleryImages ?? []), project.afterImage, project.coverImage])
        .filter((src): src is string => Boolean(src))
    )
  ).slice(0, 8);

  const crumbs = breadcrumbLabels[safeLang === 'ru' ? 'ru' : 'uz'];
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: crumbs.home, item: getLocalizedAbsoluteUrl(BASE_URL, safeLang) },
      {
        '@type': 'ListItem',
        position: 2,
        name: crumbs.prices,
        item: getLocalizedAbsoluteUrl(BASE_URL, safeLang, '/narxlar'),
      },
    ],
  };

  return (
    <div className="flex-grow">
      <Script
        id="json-ld-breadcrumb-narxlar"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonStringify(breadcrumbSchema) }}
      />
      <NarxlarClient lang={safeLang} cases={cases} policy={dictionary.pricingPolicy} showcase={showcase} />
    </div>
  );
};

export default TariflarPage;
