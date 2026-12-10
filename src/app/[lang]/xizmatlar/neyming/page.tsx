import { Metadata } from 'next';
import { getDictionary, Locale } from '@/lib/dictionaries';
import NamingClient from './naming-client';
import ServiceLanding from '@/components/service-landing/service-landing';
import { NAMING_PAGE } from '@/lib/service-pages/naming';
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
  // Uzbek-first: batafsil sahifa avval o'zbekchada; tarjimalar tayyor bo'lguncha
  // boshqa tillar eski sahifani ko'rsatadi.
  if (lang === 'uz') {
    const dictionary = await getDictionary('uz');
    const works = await fetchServiceWorks(NAMING_PAGE.serviceKey, lang);
    const { facts, serviceFacts: labels } = { facts: dictionary.namingPage.facts, serviceFacts: dictionary.serviceFacts };
    // Nom tanlash va bosqichlar savollari matni `uz.json` dan olinadi (yagona manba).
    const extraFaqs = facts && labels ? buildServiceFaqs('uz', 'naming', facts, labels).slice(2, 4) : [];
    const content = { ...NAMING_PAGE, faqs: [NAMING_PAGE.faqs[0], ...extraFaqs, ...NAMING_PAGE.faqs.slice(1)] };
    return (
      <>
        <ServiceJsonLd
          lang="uz"
          path="/xizmatlar/neyming"
          name="Neyming — brend nomini ishlab chiqish"
          description={NAMING_PAGE.hero.lead}
          faqs={content.faqs}
        />
        <ServiceLanding content={content} works={works} />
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
      {facts && labels && (
        <LocalizedServiceFacts lang={lang as Locale} serviceId="naming" copy={facts} labels={labels} />
      )}
    </>
  );
}
