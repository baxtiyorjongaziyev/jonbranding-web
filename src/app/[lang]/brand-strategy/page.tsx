import type { Metadata } from 'next';
import TopicLinks from '@/components/sections/topic-links';
import { Locale } from '@/lib/dictionaries';
import { getLocalizedAbsoluteUrl } from '@/lib/i18n/locale';
import { safeJsonStringify } from '@/lib/security';
import { BRAND_STRATEGY_SERVICE } from '@/lib/sales-content';
import BrandStrategyClient from './brand-strategy-client';

const BASE_URL = 'https://www.jonbranding.uz';
const VALID_LOCALES: Locale[] = ['uz', 'ru', 'en', 'zh'];
const ROUTE = '/brand-strategy';

const TITLE = 'Brand Strategy xizmati';
const DESCRIPTION =
  'Biznes uchun positioning, auditoriya, value proposition, differentiation va brand platform ishlab chiqish. Jon Branding Brand Strategy xizmati.';

const RU_TITLE = 'Стратегия бренда для бизнеса';
const RU_DESCRIPTION = 'Позиционирование, аудитория, ценностное предложение, отличия и платформа бренда. Стратегическая услуга Jon Branding.';

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const isRu = lang === 'ru';
  const title = isRu ? RU_TITLE : TITLE;
  const description = isRu ? RU_DESCRIPTION : DESCRIPTION;
  const url = getLocalizedAbsoluteUrl(BASE_URL, isRu ? 'ru' : 'uz', ROUTE);
  return {
    title,
    description,
    robots: { index: lang === 'uz' || isRu, follow: true },
    alternates: {
      canonical: url,
      ...((lang === 'uz' || isRu) && { languages: {
        uz: getLocalizedAbsoluteUrl(BASE_URL, 'uz', ROUTE),
        ru: getLocalizedAbsoluteUrl(BASE_URL, 'ru', ROUTE),
        'x-default': getLocalizedAbsoluteUrl(BASE_URL, 'uz', ROUTE),
      } }),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Jon.Branding',
      type: 'website',
      images: [{ url: '/share.jpg', width: 1200, height: 630, alt: isRu ? 'Стратегия бренда — Jon Branding' : 'Brand Strategy — Jon Branding' }],
    },
  };
}

const BrandStrategyPage = async (props: { params: Promise<{ lang: Locale }> }) => {
  const { lang } = await props.params;
  const safeLang = VALID_LOCALES.includes(lang) ? lang : 'uz';

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: safeLang === 'ru' ? 'Главная' : 'Bosh sahifa', item: getLocalizedAbsoluteUrl(BASE_URL, safeLang) },
      { '@type': 'ListItem', position: 2, name: safeLang === 'ru' ? 'Услуги' : 'Xizmatlar', item: getLocalizedAbsoluteUrl(BASE_URL, safeLang, '/xizmatlar') },
      { '@type': 'ListItem', position: 3, name: safeLang === 'ru' ? 'Стратегия бренда' : 'Brand Strategy', item: getLocalizedAbsoluteUrl(BASE_URL, safeLang, ROUTE) },
    ],
  };

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: safeLang === 'ru' ? 'Стратегия бренда' : 'Brand Strategy',
    provider: {
      '@type': 'Organization',
      name: 'Jon Branding',
      url: BASE_URL,
    },
    serviceType: safeLang === 'ru' ? 'Стратегия бренда' : 'Brand Strategy',
    description: safeLang === 'ru' ? RU_DESCRIPTION : DESCRIPTION,
    offers: {
      '@type': 'Offer',
      price: BRAND_STRATEGY_SERVICE.price.replace(/\s/g, ''),
      priceCurrency: 'UZS',
      availability: 'https://schema.org/InStock',
      url: getLocalizedAbsoluteUrl(BASE_URL, safeLang === 'ru' ? 'ru' : 'uz', ROUTE),
    },
  };

  return (
    <div className="flex-grow">
      <script
        id="json-ld-breadcrumb-brand-strategy"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonStringify(breadcrumbSchema) }}
      />
      <script
        id="json-ld-service-brand-strategy"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonStringify(serviceSchema) }}
      />
      <BrandStrategyClient language={safeLang} />
      <TopicLinks lang={safeLang} topic="strategy" />
    </div>
  );
};

export default BrandStrategyPage;
