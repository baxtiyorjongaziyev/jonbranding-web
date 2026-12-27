import { Metadata } from 'next';
import TopicLinks from '@/components/sections/topic-links';
import NamingChecklist from '@/components/sections/naming-checklist';
import PatentNameMagnet from '@/components/sections/patent-name-magnet';
import { getDictionary, Locale } from '@/lib/dictionaries';
import NamingClient from './naming-client';
import ServiceLanding from '@/components/service-landing/service-landing';
import RelatedSolutions from '@/components/service-landing/related-solutions';
import { NAMING_PAGE } from '@/lib/service-pages/naming';
import { NAMING_PAGE_RU } from '@/lib/service-pages/ru/naming';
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
  const metadata = dictionary.namingPage?.metadata;
  const currency = dictionary.serviceFacts?.currency ?? '';
  const fill = (v: string) => fillServiceTokens(v, lang, 'naming', currency);

  return {
    title: pageTitle(metadata?.title ? fill(metadata.title) : "Neyming Xizmati"),
    description: metadata?.description ? fill(metadata.description) : "Professional brend neyming xizmatlari.",
    keywords: metadata?.keywords ? fill(metadata.keywords) : "neyming, naming, brend nomi",
  };
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  if (lang === 'uz' || lang === 'ru') {
    const page = lang === 'ru' ? NAMING_PAGE_RU : NAMING_PAGE;
    const dictionary = await getDictionary(lang);
    const works = await fetchServiceWorks(page.serviceKey, lang);
    const { facts, serviceFacts: labels } = { facts: dictionary.namingPage.facts, serviceFacts: dictionary.serviceFacts };
    // Nom tanlash va bosqichlar savollari matni `uz.json` dan olinadi (yagona manba).
    const extraFaqs = facts && labels ? buildServiceFaqs(lang, 'naming', facts, labels).slice(2, 4) : [];
    const content = { ...page, faqs: [page.faqs[0], ...extraFaqs, ...page.faqs.slice(1)] };
    return (
      <>
        <ServiceJsonLd
          lang={lang}
          path="/xizmatlar/neyming"
          name={page.hero.title}
          description={page.hero.lead}
          faqs={content.faqs}
          faqLang={lang}
        />
        <ServiceLanding content={content} works={works} lang={lang}>
          <NamingChecklist lang={lang} />
          <PatentNameMagnet lang={lang} placement="neyming" withNaming />
          <RelatedSolutions lang={lang} topic="naming" />
        </ServiceLanding>
        <TopicLinks lang={lang} topic="naming" />
      </>
    );
  }

  const dictionary = await getDictionary(lang as Locale);
  const facts = dictionary.namingPage.facts;
  const labels = dictionary.serviceFacts;
  const fill = (v: string) => fillServiceTokens(v, lang, 'naming', labels?.currency ?? '');
  const faqs = facts && labels ? buildServiceFaqs(lang as Locale, 'naming', facts, labels) : undefined;

  return (
    <>
      <ServiceJsonLd
        lang={lang as Locale}
        path="/xizmatlar/neyming"
        name={dictionary.namingPage.title}
        description={fill(dictionary.namingPage.metadata.description)}
        faqs={faqs}
        faqLang={lang as Locale}
      />
      <NamingClient lang={lang as Locale} translations={dictionary.namingPage} />
      <NamingChecklist lang={lang as Locale} />
      <PatentNameMagnet lang={lang as Locale} placement="neyming" withNaming />
      <RelatedSolutions lang={lang as Locale} topic="naming" />
      {facts && labels && (
        <LocalizedServiceFacts lang={lang as Locale} serviceId="naming" copy={facts} labels={labels} />
      )}
      <TopicLinks lang={lang} topic="naming" />
    </>
  );
}
