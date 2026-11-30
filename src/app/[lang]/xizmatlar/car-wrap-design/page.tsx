import type { Metadata } from 'next';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import { getDictionary, Locale } from '@/lib/dictionaries';
import CarWrapDesignClient from './car-wrap-design-client';
import { getPageAlternates, pageTitle } from '@/lib/seo';

type Props = {
  params: Promise<{ lang: string }>;
};

async function getPageTranslations(lang: string) {
  const dictionary = await getDictionary(lang as Locale);
  if (dictionary.carWrapPage) return dictionary.carWrapPage;

  const uzDictionary = await getDictionary('uz');
  return uzDictionary.carWrapPage;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const translations = await getPageTranslations(lang);
  const metadata = translations.metadata;
  const canonicalUrl =
    lang === 'uz'
      ? 'https://www.jonbranding.uz/xizmatlar/car-wrap-design'
      : `https://www.jonbranding.uz/${lang}/xizmatlar/car-wrap-design`;

  return {
    title: pageTitle(metadata.title),
    description: metadata.description,
    keywords: metadata.keywords,
    alternates: getPageAlternates(
      (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale,
      '/xizmatlar/car-wrap-design',
    ),
    openGraph: {
      title: metadata.title,
      description: metadata.description,
      url: canonicalUrl,
      siteName: 'Jon.Branding',
      images: [
        {
          url: '/images/cms/og-image.jpeg',
          width: 1200,
          height: 630,
          alt: metadata.title,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: metadata.title,
      description: metadata.description,
      images: ['/images/cms/og-image.jpeg'],
    },
  };
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const translations = await getPageTranslations(lang);

  const locale = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;

  return (
    <>
      <ServiceJsonLd
        lang={locale}
        path="/xizmatlar/car-wrap-design"
        name={translations.metadata.title}
        description={translations.metadata.description}
        faqs={translations.faq.items.map((item: { question: string; answer: string }) => ({ q: item.question, a: item.answer }))}
        faqLang={locale}
      />
      <CarWrapDesignClient translations={translations} />
    </>
  );
}