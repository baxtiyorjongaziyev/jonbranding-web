import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import TopicLinks from '@/components/sections/topic-links';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import { getDictionary } from '@/lib/dictionaries';
import { defaultLocale, locales, type Locale } from '@/lib/i18n/locale';
import { pageTitle } from '@/lib/seo';
import { getServicePage } from '@/lib/service-pages/i18n';
import { fillServiceTokens } from '@/lib/service-pages/localized-facts';
import { fetchServiceWorks } from '@/lib/service-pages/works';
import fallback from '@/locales/service-landing/metadata-fallback-uz.json';
import RelatedSolutions, { relatedCopy } from './related-solutions';
import ServiceLanding from './service-landing';

export type ServiceRouteProps = { params: Promise<{ lang: string }> };

const routes = {
  logo: { slug: 'logo-dizayni', section: 'logoDesignPage', header: 'logo_design', topic: 'logo' },
  brandbook: { slug: 'brandbook', section: 'brandbookPage', header: 'brandbook', topic: 'brandbook' },
  'visual-identity': { slug: 'firmenniy-stil', section: 'corporateStylePage', header: 'corporate_style', topic: 'identity' },
  packaging: { slug: 'qadoq-dizayni', section: 'packagingPage', header: 'packaging_design', topic: 'packaging' },
  naming: { slug: 'neyming', section: 'namingPage', header: null, topic: 'naming' },
} as const;

type RouteKey = keyof typeof routes;

function resolveLocale(lang: string): Locale {
  return locales.find((locale) => locale === lang) ?? defaultLocale;
}

function localizedMetadata(key: RouteKey, locale: Locale, dictionary: Awaited<ReturnType<typeof getDictionary>>) {
  const metadata = dictionary[routes[key].section]?.metadata;
  const fill = (value: string) => fillServiceTokens(value, locale, key, dictionary.serviceFacts?.currency ?? '');
  return {
    title: pageTitle(metadata?.title ? fill(metadata.title) : fallback[key].title),
    description: metadata?.description ? fill(metadata.description) : fallback[key].description,
    keywords: metadata?.keywords ? fill(metadata.keywords) : fallback[key].keywords,
  };
}

export async function serviceMetadata(key: RouteKey, { params }: ServiceRouteProps): Promise<Metadata> {
  const locale = resolveLocale((await params).lang);
  return localizedMetadata(key, locale, await getDictionary(locale));
}

export async function renderServiceRoute(
  key: RouteKey,
  { params }: ServiceRouteProps,
  extra?: (locale: Locale) => ReactNode,
) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const route = routes[key];
  const content = getServicePage(locale, key);
  const [dictionary, works, related] = await Promise.all([
    getDictionary(locale),
    fetchServiceWorks(content.serviceKey, locale),
    relatedCopy(locale),
  ]);
  const description = key === 'naming' && !dictionary.namingPage?.metadata?.description
    ? content.hero.lead
    : localizedMetadata(key, locale, dictionary).description;

  return (
    <>
      <ServiceJsonLd
        lang={locale}
        path={`/xizmatlar/${route.slug}`}
        name={route.header ? dictionary.header[route.header] : content.serviceName}
        description={description}
        priceValue={content.priceValue}
        faqs={content.faqs}
        faqLang={locale}
      />
      <ServiceLanding content={content} copy={dictionary.serviceLanding} works={works} lang={locale}>
        {extra?.(locale)}
        <RelatedSolutions lang={locale} topic={route.topic} copy={related} />
      </ServiceLanding>
      <TopicLinks lang={lang} topic={route.topic} />
    </>
  );
}
