import { getLocalizedAbsoluteUrl, type Locale } from '@/lib/i18n/locale';
import { safeJsonStringify } from '@/lib/security';
import { ORGANIZATION_ID, SITE_URL } from '@/lib/seo';

type Props = {
  lang: Locale;
  path: string;
  name: string;
  description: string;
  /** Rasmiy UZS narx (sales-content manbasidan) — Schema.org Offer uchun. */
  priceValue?: number;
  offers?: { name: string; priceValue: number }[];
  priceCurrency?: string;
  /** Sahifada ko'rinadigan jarayon bosqichlari — HowTo sifatida beriladi (AEO). */
  howToSteps?: { title: string; desc?: string }[];
  /** Sahifada ko'rinadigan savol-javoblar — FAQPage sifatida beriladi (AEO). */
  faqs?: { q: string; a: string }[];
  faqLang?: Locale;
};

export default function ServiceJsonLd({
  lang,
  path,
  name,
  description,
  priceValue,
  offers,
  priceCurrency = 'UZS',
  howToSteps,
  faqs,
  faqLang,
}: Props) {
  const url = getLocalizedAbsoluteUrl(SITE_URL, lang, path);
  const resolvedFaqLang = faqLang ?? lang;
  const homeLabel =
    lang === 'uz' ? 'Bosh sahifa' :
    lang === 'ru' ? 'Главная' :
    lang === 'zh' ? '首页' :
    'Home';
  const servicesLabel =
    lang === 'uz' ? 'Xizmatlar' :
    lang === 'ru' ? 'Услуги' :
    lang === 'zh' ? '服务' :
    'Services';

  const listedOffers = offers?.map(item => ({
    '@type': 'Offer',
    name: item.name,
    price: String(item.priceValue),
    priceCurrency,
    url,
  }));
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name,
        description,
        url,
        inLanguage: lang,
        provider: { '@id': ORGANIZATION_ID },
        areaServed: [
          { '@type': 'Country', name: 'Uzbekistan' },
          { '@type': 'Place', name: 'Central Asia' },
        ],
        ...(typeof priceValue === 'number' && priceValue > 0
          ? {
              offers: {
                '@type': 'Offer',
                price: String(priceValue),
                priceCurrency,
                availability: 'https://schema.org/InStock',
                url,
              },
            }
          : {}),
        ...(listedOffers?.length && { offers: listedOffers }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumbs`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: homeLabel,
            item: getLocalizedAbsoluteUrl(SITE_URL, lang),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: servicesLabel,
            item: getLocalizedAbsoluteUrl(SITE_URL, lang, '/xizmatlar'),
          },
          ...(path === '/xizmatlar' ? [] : [
            { '@type': 'ListItem', position: 3, name, item: url },
          ]),
        ],
      },
      ...(howToSteps?.length
        ? [
            {
              '@type': 'HowTo',
              '@id': `${url}#howto`,
              name,
              inLanguage: resolvedFaqLang,
              step: howToSteps.map((step, index) => ({
                '@type': 'HowToStep',
                position: index + 1,
                name: step.title,
                ...(step.desc ? { text: step.desc } : {}),
              })),
            },
          ]
        : []),
      ...(faqs?.length
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${url}#faq`,
              inLanguage: resolvedFaqLang,
              about: { '@id': `${url}#service` },
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <script
      id={`json-ld-service-${lang}-${path.split('/').filter(Boolean).pop()}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonStringify(graph) }}
    />
  );
}

type LandingCopy = {
  metadata: { title: string; description: string };
  faq: { items: Array<{ question: string; answer: string }> };
};

/** Lug'atdan (metadata + faq) Service/FAQPage JSON-LD — oddiy landing sahifalar uchun. */
export function LandingServiceJsonLd({ lang, path, copy }: { lang: string; path: string; copy: LandingCopy }) {
  const locale = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;
  return (
    <ServiceJsonLd
      lang={locale}
      path={path}
      name={copy.metadata.title}
      description={copy.metadata.description}
      faqs={copy.faq.items.map((item) => ({ q: item.question, a: item.answer }))}
      faqLang={locale}
    />
  );
}
