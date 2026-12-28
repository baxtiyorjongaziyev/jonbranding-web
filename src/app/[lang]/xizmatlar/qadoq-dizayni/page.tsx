import { Metadata } from 'next';
import PrintCheckMagnet from '@/components/sections/print-check-magnet';
import TopicLinks from '@/components/sections/topic-links';
import { getDictionary, Locale } from '@/lib/dictionaries';
import ServiceLanding from '@/components/service-landing/service-landing';
import RelatedSolutions from '@/components/service-landing/related-solutions';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import { fetchServiceWorks } from '@/lib/service-pages/works';
import { pageTitle } from '@/lib/seo';
import { fillServiceTokens } from '@/lib/service-pages/localized-facts';
import { getServicePage } from '@/lib/service-pages/i18n';

export const revalidate = 86400;

type Props = {
  params: Promise<{ lang: string }>;
};

function toLocale(lang: string): Locale {
  return (['uz', 'ru', 'en', 'zh'] as const).includes(lang as Locale) ? (lang as Locale) : 'uz';
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const locale = toLocale(lang);
  const dictionary = await getDictionary(locale);
  const metadata = dictionary.packagingPage?.metadata;
  const currency = dictionary.serviceFacts?.currency ?? '';
  const fill = (v: string) => fillServiceTokens(v, locale, 'packaging', currency);

  return {
    title: pageTitle(metadata?.title ? fill(metadata.title) : 'Qadoq Dizayni | Professional Mahsulot Dizayni'),
    description: metadata?.description ? fill(metadata.description) : 'Mahsulotingizni rastada ajratib turadigan professional qadoq dizaynlarini tayyorlaymiz.',
    keywords: metadata?.keywords ? fill(metadata.keywords) : 'qadoq dizayn, qadoqlash, mahsulot dizayni, brending, packaging design',
  };
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const locale = toLocale(lang);
  const content = getServicePage(locale, 'packaging');
  const [dictionary, works] = await Promise.all([
    getDictionary(locale),
    fetchServiceWorks(content.serviceKey, locale),
  ]);
  const fill = (v: string) => fillServiceTokens(v, locale, 'packaging', dictionary.serviceFacts?.currency ?? '');

  return (
    <>
      <ServiceJsonLd
        lang={locale}
        path="/xizmatlar/qadoq-dizayni"
        name={dictionary.header.packaging_design}
        description={fill(dictionary.packagingPage.metadata.description)}
        faqs={content.faqs}
        faqLang={locale}
      />
      <ServiceLanding content={content} works={works} lang={locale}>
        <PrintCheckMagnet lang={locale} placement="qadoq" />
        <RelatedSolutions lang={locale} topic="packaging" />
      </ServiceLanding>
      <TopicLinks lang={lang} topic="packaging" />
    </>
  );
}
