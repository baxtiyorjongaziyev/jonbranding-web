import { Metadata } from 'next';
import TopicLinks from '@/components/sections/topic-links';
import NamingChecklist from '@/components/sections/naming-checklist';
import PatentNameMagnet from '@/components/sections/patent-name-magnet';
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
  const metadata = dictionary.namingPage?.metadata;
  const currency = dictionary.serviceFacts?.currency ?? '';
  const fill = (v: string) => fillServiceTokens(v, locale, 'naming', currency);

  return {
    title: pageTitle(metadata?.title ? fill(metadata.title) : 'Neyming Xizmati'),
    description: metadata?.description ? fill(metadata.description) : 'Professional brend neyming xizmatlari.',
    keywords: metadata?.keywords ? fill(metadata.keywords) : 'neyming, naming, brend nomi',
  };
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const locale = toLocale(lang);
  const content = getServicePage(locale, 'naming');
  const [dictionary, works] = await Promise.all([
    getDictionary(locale),
    fetchServiceWorks(content.serviceKey, locale),
  ]);
  const metadata = dictionary.namingPage?.metadata;
  const fill = (v: string) => fillServiceTokens(v, locale, 'naming', dictionary.serviceFacts?.currency ?? '');

  return (
    <>
      <ServiceJsonLd
        lang={locale}
        path="/xizmatlar/neyming"
        name={content.serviceName}
        description={metadata?.description ? fill(metadata.description) : content.hero.lead}
        faqs={content.faqs}
        faqLang={locale}
      />
      <ServiceLanding content={content} works={works} lang={locale}>
        <NamingChecklist lang={locale} />
        <PatentNameMagnet lang={locale} placement="neyming" withNaming />
        <RelatedSolutions lang={locale} topic="naming" />
      </ServiceLanding>
      <TopicLinks lang={lang} topic="naming" />
    </>
  );
}
