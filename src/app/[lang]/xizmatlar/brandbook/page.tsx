import { Metadata } from 'next';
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
  const metadata = dictionary.brandbookPage?.metadata;
  const currency = dictionary.serviceFacts?.currency ?? '';
  const fill = (v: string) => fillServiceTokens(v, locale, 'brandbook', currency);

  return {
    title: pageTitle(metadata?.title ? fill(metadata.title) : "Brendbuk ishlab chiqish | Brend qo'llanmasi"),
    description: metadata?.description ? fill(metadata.description) : "Brend izchilligini ta'minlovchi brendbuk: logotip qoidalari, ranglar, shriftlar va maketlar.",
    keywords: metadata?.keywords ? fill(metadata.keywords) : "brandbook, brendbuk, gaydlayn, brend qo'llanmasi, aydentika",
  };
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const locale = toLocale(lang);
  const content = getServicePage(locale, 'brandbook');
  const [dictionary, works] = await Promise.all([
    getDictionary(locale),
    fetchServiceWorks(content.serviceKey, locale),
  ]);
  const fill = (v: string) => fillServiceTokens(v, locale, 'brandbook', dictionary.serviceFacts?.currency ?? '');

  return (
    <>
      <ServiceJsonLd
        lang={locale}
        path="/xizmatlar/brandbook"
        name={dictionary.header.brandbook}
        description={fill(dictionary.brandbookPage.metadata.description)}
        faqs={content.faqs}
        faqLang={locale}
      />
      <ServiceLanding content={content} works={works} lang={locale}>
        <RelatedSolutions lang={locale} topic="brandbook" />
      </ServiceLanding>
      <TopicLinks lang={lang} topic="brandbook" />
    </>
  );
}
