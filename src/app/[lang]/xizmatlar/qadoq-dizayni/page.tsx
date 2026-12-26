import { Metadata } from 'next';
import PrintCheckMagnet from '@/components/sections/print-check-magnet';
import TopicLinks from '@/components/sections/topic-links';
import { getDictionary, Locale } from '@/lib/dictionaries';
import PackagingClient from './packaging-client';
import ServiceLanding from '@/components/service-landing/service-landing';
import RelatedSolutions from '@/components/service-landing/related-solutions';
import { PACKAGING_PAGE } from '@/lib/service-pages/packaging';
import { PACKAGING_PAGE_RU } from '@/lib/service-pages/ru/packaging';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import { fetchPortfolioList } from '@/lib/data/portfolio';
import { pickServiceWorks } from '@/lib/service-pages/works';
import { pageTitle } from '@/lib/seo';
import { fillServiceTokens } from '@/lib/service-pages/localized-facts';
import LocalizedServiceFacts, { buildServiceFaqs } from '@/components/service-landing/localized-service-facts';

export const revalidate = 86400;

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const dictionary = await getDictionary(lang as Locale);
  const metadata = dictionary.packagingPage?.metadata;
  const currency = dictionary.serviceFacts?.currency ?? '';
  const fill = (v: string) => fillServiceTokens(v, lang, 'packaging', currency);

  return {
    title: pageTitle(metadata?.title ? fill(metadata.title) : "Qadoq Dizayni | Professional Mahsulot Dizayni"),
    description: metadata?.description ? fill(metadata.description) : "Mahsulotingizni rastada ajratib turadigan professional qadoq dizaynlarini tayyorlaymiz.",
    keywords: metadata?.keywords ? fill(metadata.keywords) : "qadoq dizayn, qadoqlash, mahsulot dizayni, brending, packaging design",
  };
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const isRich = lang === 'uz' || lang === 'ru';
  const content = lang === 'ru' ? PACKAGING_PAGE_RU : PACKAGING_PAGE;
  const [dictionary, portfolio] = await Promise.all([
    getDictionary(lang as Locale),
    fetchPortfolioList(lang),
  ]);
  const works = isRich ? pickServiceWorks(portfolio, content.serviceKey) : [];
  const related = (
    <RelatedSolutions
      lang={lang as Locale}
      topic="packaging"
      showRashMilk={portfolio.some(({ slug }) => slug === 'rashmilk')}
    />
  );

  const fillPage = (v: string) => fillServiceTokens(v, lang, 'packaging', dictionary.serviceFacts?.currency ?? '');
  const facts = dictionary.packagingPage.facts;
  const labels = dictionary.serviceFacts;
  const localizedFaqs = !isRich && facts && labels ? buildServiceFaqs(lang as Locale, 'packaging', facts, labels) : undefined;

  return (
    <>
      <ServiceJsonLd
        lang={lang as Locale}
        path="/xizmatlar/qadoq-dizayni"
        name={dictionary.header.packaging_design}
        description={fillPage(dictionary.packagingPage.metadata.description)}
        faqs={isRich ? content.faqs : localizedFaqs}
        faqLang={lang as Locale}
      />
      {/* Uzbek-first: zamonaviy ServiceLanding sahifasi */}
      {isRich ? (
        <ServiceLanding content={content} works={works} lang={lang === 'ru' ? 'ru' : 'uz'}>
          <PrintCheckMagnet lang={lang as Locale} placement="qadoq" />
          {related}
        </ServiceLanding>
      ) : (
        <>
          <PackagingClient lang={lang as Locale} translations={dictionary.packagingPage} />
          <PrintCheckMagnet lang={lang as Locale} placement="qadoq" />
          {related}
          {facts && labels && (
            <LocalizedServiceFacts lang={lang as Locale} serviceId="packaging" copy={facts} labels={labels} />
          )}
        </>
      )}
      <TopicLinks lang={lang} topic="packaging" />
    </>
  );
}
