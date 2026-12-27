import { Metadata } from 'next';
import TopicLinks from '@/components/sections/topic-links';
import { getDictionary, Locale } from '@/lib/dictionaries';
import CorporateClient from './corporate-client';
import ServiceLanding from '@/components/service-landing/service-landing';
import RelatedSolutions from '@/components/service-landing/related-solutions';
import { VISUAL_IDENTITY_PAGE } from '@/lib/service-pages/visual-identity';
import { VISUAL_IDENTITY_PAGE_RU } from '@/lib/service-pages/ru/visual-identity';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import { fetchServiceWorks } from '@/lib/service-pages/works';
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
  const metadata = dictionary.corporateStylePage?.metadata;
  const currency = dictionary.serviceFacts?.currency ?? '';
  const fill = (v: string) => fillServiceTokens(v, lang, 'visual-identity', currency);

  return {
    title: pageTitle(metadata?.title ? fill(metadata.title) : "Firma Uslubi Ishlab Chiqish | Korporativ Aydentika"),
    description: metadata?.description ? fill(metadata.description) : "Brendingizni tanitadigan yaxlit korporativ uslub va vizual tizim ishlab chiqamiz.",
    keywords: metadata?.keywords ? fill(metadata.keywords) : "firma uslubi, korporativ aydentika, brend uslubi, korporativ dizayn",
  };
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const isRich = lang === 'uz' || lang === 'ru';
  const content = lang === 'ru' ? VISUAL_IDENTITY_PAGE_RU : VISUAL_IDENTITY_PAGE;
  const [dictionary, works] = await Promise.all([
    getDictionary(lang as Locale),
    isRich ? fetchServiceWorks(content.serviceKey, lang) : Promise.resolve([]),
  ]);

  const fillPage = (v: string) => fillServiceTokens(v, lang, 'visual-identity', dictionary.serviceFacts?.currency ?? '');
  const facts = dictionary.corporateStylePage.facts;
  const labels = dictionary.serviceFacts;
  const localizedFaqs = !isRich && facts && labels ? buildServiceFaqs(lang as Locale, 'visual-identity', facts, labels) : undefined;

  return (
    <>
      <ServiceJsonLd
        lang={lang as Locale}
        path="/xizmatlar/firmenniy-stil"
        name={dictionary.header.corporate_style}
        description={fillPage(dictionary.corporateStylePage.metadata.description)}
        faqs={isRich ? content.faqs : localizedFaqs}
        faqLang={lang as Locale}
      />
      {/* Uzbek-first: zamonaviy ServiceLanding sahifasi */}
      {isRich ? (
        <ServiceLanding content={content} works={works} lang={lang === 'ru' ? 'ru' : 'uz'}>
          <RelatedSolutions lang={lang as Locale} topic="identity" />
        </ServiceLanding>
      ) : (
        <>
          <CorporateClient lang={lang as Locale} translations={dictionary.corporateStylePage} />
          <RelatedSolutions lang={lang as Locale} topic="identity" />
          {facts && labels && (
            <LocalizedServiceFacts lang={lang as Locale} serviceId="visual-identity" copy={facts} labels={labels} />
          )}
        </>
      )}
      <TopicLinks lang={lang} topic="identity" />
    </>
  );
}
