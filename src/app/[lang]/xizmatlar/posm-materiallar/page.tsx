import type { Metadata } from 'next';
import TopicLinks from '@/components/sections/topic-links';
import PosmShelf from '@/components/sections/posm-shelf';
import { LandingServiceJsonLd } from '@/components/structured-data/service-json-ld';
import { getDictionary, Locale } from '@/lib/dictionaries';
import PosmMateriallarClient from './posm-materiallar-client';
import posmUz from '@/locales/posm-uz.json';
import posmRu from '@/locales/posm-ru.json';
import posmEn from '@/locales/posm-en.json';
import posmZh from '@/locales/posm-zh.json';
import { buildLandingMetadata, toLandingLocale } from '@/lib/service-pages/landing-metadata';
import { getPageAlternates } from '@/lib/seo';

type Props = {
  params: Promise<{ lang: string }>;
};

// Oldin ru/en/zh sahifalar ham o'zbekcha matn bilan chiqardi.
const POSM_BY_LANG: Record<string, typeof posmUz> = { uz: posmUz, ru: posmRu, en: posmEn, zh: posmZh };

async function getPageTranslations(lang: string) {
  const dictionary = await getDictionary(lang as Locale);
  if (dictionary.posmPage) return dictionary.posmPage;
  return POSM_BY_LANG[lang] ?? posmUz;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const translations = await getPageTranslations(lang);
  const path = '/xizmatlar/posm-materiallar';
  return buildLandingMetadata(lang, path, translations.metadata, getPageAlternates(toLandingLocale(lang), path));
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const translations = await getPageTranslations(lang);

  return (
    <>
      <LandingServiceJsonLd lang={lang} path="/xizmatlar/posm-materiallar" copy={translations} />
      <PosmMateriallarClient translations={translations}>
        <PosmShelf lang={toLandingLocale(lang)} />
      </PosmMateriallarClient>
      <TopicLinks lang={lang} topic="posm" />
    </>
  );
}
