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
  const metadata = dictionary.logoDesignPage?.metadata;
  const currency = dictionary.serviceFacts?.currency ?? '';
  const fill = (v: string) => fillServiceTokens(v, locale, 'logo', currency);

  return {
    title: pageTitle(metadata?.title ? fill(metadata.title) : 'Logotip dizayni | Toshkentda logotip buyurtma qilish'),
    description: metadata?.description ? fill(metadata.description) : "Biznesingiz uchun strategik logotip: 3 ta konsepsiya, barcha fayl formatlari va qo'llash qoidalari.",
    keywords: metadata?.keywords ? fill(metadata.keywords) : 'logo dizayn, logotip buyurtma qilish, brending, aydentika',
  };
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const locale = toLocale(lang);
  const content = getServicePage(locale, 'logo');
  const [dictionary, works] = await Promise.all([
    getDictionary(locale),
    fetchServiceWorks(content.serviceKey, locale),
  ]);
  const fill = (v: string) => fillServiceTokens(v, locale, 'logo', dictionary.serviceFacts?.currency ?? '');

  return (
    <>
      <ServiceJsonLd
        lang={locale}
        path="/xizmatlar/logo-dizayni"
        name={dictionary.header.logo_design}
        description={fill(dictionary.logoDesignPage.metadata.description)}
        faqs={content.faqs}
        faqLang={locale}
      />
      <ServiceLanding content={content} works={works} lang={locale}>
        <RelatedSolutions lang={locale} topic="logo" />
      </ServiceLanding>
      <TopicLinks lang={lang} topic="logo" />
    </>
  );
}
