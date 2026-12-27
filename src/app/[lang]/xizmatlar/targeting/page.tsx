import type { Metadata } from 'next';
import TopicLinks from '@/components/sections/topic-links';
import TargetingReport from '@/components/sections/targeting-report';
import reportCopy from '@/locales/resources/targeting.json';
import { LandingServiceJsonLd } from '@/components/structured-data/service-json-ld';
import TargetingClient from './targeting-client';
import targetingUz from '@/locales/targeting-uz.json';
import targetingRu from '@/locales/targeting-ru.json';
import targetingEn from '@/locales/targeting-en.json';
import targetingZh from '@/locales/targeting-zh.json';
import { buildLandingMetadata, toLandingLocale } from '@/lib/service-pages/landing-metadata';
import { fillTargetingTokens, getTargetingTiers } from '@/lib/service-pages/targeting';
import { getPageAlternates } from '@/lib/seo';

export const revalidate = 86400;

const PATH = '/xizmatlar/targeting';
const COPY_BY_LANG: Record<string, typeof targetingUz> = { uz: targetingUz, ru: targetingRu, en: targetingEn, zh: targetingZh };

type Props = {
  params: Promise<{ lang: string }>;
};

/** Matn lug'atdan, narx `sales-content` dan: `{standardPrice}` kabi belgilar shu yerda to'ldiriladi. */
function getCopy(lang: string) {
  const locale = toLandingLocale(lang);
  return fillTargetingTokens(COPY_BY_LANG[locale] ?? targetingUz, locale);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  return buildLandingMetadata(lang, PATH, getCopy(lang).metadata, getPageAlternates(toLandingLocale(lang), PATH));
}

export default async function Page(props: Props) {
  const { lang } = await props.params;
  const copy = getCopy(lang);
  const { tiers, currency } = getTargetingTiers(toLandingLocale(lang));

  return (
    <>
      <LandingServiceJsonLd lang={lang} path={PATH} copy={copy} />
      <TargetingClient copy={copy} tiers={tiers} currency={currency} reportLink={reportCopy[toLandingLocale(lang)].link} />
      <TargetingReport lang={toLandingLocale(lang)} />
      <TopicLinks lang={lang} topic="targeting" />
    </>
  );
}
