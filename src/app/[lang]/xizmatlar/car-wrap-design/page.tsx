import type { Metadata } from 'next';
import TopicLinks from '@/components/sections/topic-links';
import { LandingServiceJsonLd } from '@/components/structured-data/service-json-ld';
import { getDictionary, Locale } from '@/lib/dictionaries';
import CarWrapDesignClient from './car-wrap-design-client';
import { buildLandingMetadata, toLandingLocale } from '@/lib/service-pages/landing-metadata';
import { getPageAlternates } from '@/lib/seo';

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
  const path = '/xizmatlar/car-wrap-design';
  return buildLandingMetadata(lang, path, translations.metadata, getPageAlternates(toLandingLocale(lang), path));
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const translations = await getPageTranslations(lang);

  return (
    <>
      <LandingServiceJsonLd lang={lang} path="/xizmatlar/car-wrap-design" copy={translations} />
      <CarWrapDesignClient translations={translations} />
      <TopicLinks lang={lang} topic="wrap" />
    </>
  );
}
