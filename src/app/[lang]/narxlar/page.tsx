import { instagramWork, isPricingWork } from './pricing-work';
import type { Metadata } from 'next';
import { getDictionary, type Locale } from '@/lib/dictionaries';
import { getLocalizedAbsoluteUrl, getLocaleAlternates } from '@/lib/i18n/locale';
import { PACKAGES } from '@/lib/sales-content';
import { shortAmount } from '@/lib/sales-content/published';
import { priceNumber } from '@/lib/sales-content/quote';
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

const lowestPackage = Math.min(...PACKAGES.map(item => priceNumber(item.price)));
const DESCRIPTIONS: Record<Locale, string> = {
  uz: `Branding xizmatlari narxlari: naming, logo, visual identity, brandbook, packaging, patent. Paketlar ${shortAmount(lowestPackage, 'uz')} mln so‘mdan.`,
  ru: `Цены на услуги брендинга: нейминг, логотип, фирменный стиль, брендбук, упаковка, патент. Пакеты от ${shortAmount(lowestPackage, 'ru')} млн сум.`,
  en: `Branding service prices: naming, logo design, visual identity, brandbook, packaging, patent. Packages from ${shortAmount(lowestPackage, 'en')}M UZS.`,
  zh: `品牌服务价格：命名、标志设计、视觉识别、品牌手册、包装设计、商标。套餐 ${shortAmount(lowestPackage, 'zh')} 万苏姆起。`,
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
  const frames: Record<string, string> = {
    shirona: '72d13e2a83',
    rashmilk: '1b016ca00c',
    arfadel: '8192571826',
    'prime-fit-brend-identikasi': 'ceef8486b9',
    boyarin: '95a3998e20',
  };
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
      gallery: project.galleryImages?.filter((url) =>
        [
          '309f735bd3',
          '8349a0ae5b',
          'b600c4dbd8',
          '23252a9100',
          '0ab20c35c7',
          'b9680b3369',
          'e8c5ce8293',
          '5536c7e6a8',
          '2a17ba5011',
          '64549e0882',
          'f3668112c2',
          'bd594c476a',
          '074f84a334',
          'fa168a8489',
          'c31e687a27',
        ].some((key) => url.includes('/' + key))
      ),
    }));

  cases.push(...instagramWork);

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
      <script
        id="json-ld-breadcrumb-narxlar"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonStringify(breadcrumbSchema) }}
      />
      <NarxlarClient lang={safeLang} cases={cases} policy={dictionary.pricingPolicy}
        priceFromPattern={dictionary.serviceLanding.priceFromPattern} />
    </div>
  );
};

export default TariflarPage;
