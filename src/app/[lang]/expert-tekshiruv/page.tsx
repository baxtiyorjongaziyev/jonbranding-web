import type { Metadata } from 'next';
import Script from 'next/script';
import { Locale } from '@/lib/dictionaries';
import { getLocalizedAbsoluteUrl } from '@/lib/i18n/locale';
import { safeJsonStringify } from '@/lib/security';
import { EXPERT_CHECK_SERVICE } from '@/lib/sales-content';
import ExpertCheckClient from './expert-check-client';

const BASE_URL = 'https://www.jonbranding.uz';
const VALID_LOCALES: Locale[] = ['uz', 'ru', 'en', 'zh'];
const ROUTE = '/expert-tekshiruv';

const TITLE = 'Ekspert tekshiruv — brend nomining patent riski';
const DESCRIPTION = `Brend nomini patentga topshirishdan oldin professional risk tahlili va yozma ekspert xulosa. ${EXPERT_CHECK_SERVICE.price} so‘m, ${EXPERT_CHECK_SERVICE.duration}.`;

const RU_TITLE = 'Экспертная проверка названия бренда';
const RU_DESCRIPTION = `Проверка рисков регистрации товарного знака до подачи заявки. Письменное экспертное заключение: ${EXPERT_CHECK_SERVICE.price} сумов за один класс, 1 рабочий день.`;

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
      } }),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Jon.Branding',
      type: 'website',
    },
  };
}

const ExpertCheckPage = async (props: { params: Promise<{ lang: Locale }> }) => {
  const { lang } = await props.params;
  const safeLang = VALID_LOCALES.includes(lang) ? lang : 'uz';

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: safeLang === 'ru' ? 'Главная' : 'Bosh sahifa', item: getLocalizedAbsoluteUrl(BASE_URL, safeLang) },
      { '@type': 'ListItem', position: 2, name: safeLang === 'ru' ? 'Цены' : 'Narxlar', item: getLocalizedAbsoluteUrl(BASE_URL, safeLang, '/narxlar') },
      { '@type': 'ListItem', position: 3, name: safeLang === 'ru' ? 'Экспертная проверка' : 'Ekspert tekshiruv', item: getLocalizedAbsoluteUrl(BASE_URL, safeLang, ROUTE) },
    ],
  };

  return (
    <div className="flex-grow">
      <Script
        id="json-ld-breadcrumb-expert-tekshiruv"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonStringify(breadcrumbSchema) }}
      />
      <ExpertCheckClient language={safeLang} />
    </div>
  );
};

export default ExpertCheckPage;
