import type { Metadata } from 'next';
import { getDictionary, Locale } from '@/lib/dictionaries';
import { getLocalizedAbsoluteUrl, getLocaleAlternates } from '@/lib/i18n/locale';
import posmUz from '@/locales/posm-uz.json';
import posmRu from '@/locales/posm-ru.json';
import posmEn from '@/locales/posm-en.json';
import posmZh from '@/locales/posm-zh.json';
import FreeOffer from '@/components/sections/free-offer';
import AtMarquee from '@/components/sections/at-marquee';
import AtManifesto from '@/components/sections/at-manifesto';
import ServicesOverview from '@/components/service-landing/services-overview';
import SolutionDirectory from '@/components/solutions/solution-directory';
import { getPublishedSection } from '@/lib/data/website-text';
import { solutionDirectory } from '@/lib/solutions/catalog';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import { buildOverviewFaqs, fillOverviewTokens } from '@/lib/service-pages/overview-facts';
import { XizmatlarHero, XizmatlarServices, XizmatlarFinalCta } from './xizmatlar-interactive';

const BASE_URL = 'https://www.jonbranding.uz';
const VALID_LOCALES: Locale[] = ['uz', 'ru', 'en', 'zh'];
const posmByLang = { uz: posmUz, ru: posmRu, en: posmEn, zh: posmZh };

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const safeLang = VALID_LOCALES.includes(lang) ? lang : 'uz';
  const dictionary = await getDictionary(safeLang);
  const currency = dictionary.serviceFacts?.currency ?? '';
  const seo = dictionary.servicesPage.seo;
  const m = {
    title: fillOverviewTokens(seo.title, safeLang, currency),
    description: fillOverviewTokens(seo.description, safeLang, currency),
    keywords: fillOverviewTokens(seo.keywords, safeLang, currency),
  };
  return {
    title: m.title,
    description: m.description,
    keywords: m.keywords,
    alternates: {
      canonical: getLocalizedAbsoluteUrl(BASE_URL, safeLang, '/xizmatlar'),
      languages: getLocaleAlternates(BASE_URL, '/xizmatlar'),
    },
    openGraph: {
      title: m.title,
      description: m.description,
      url: getLocalizedAbsoluteUrl(BASE_URL, safeLang, '/xizmatlar'),
      siteName: 'Jon.Branding',
      images: [{ url: '/share.jpg', width: 1200, height: 630, alt: 'Jon.Branding xizmatlari' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: m.title,
      description: m.description,
      images: ['/share.jpg'],
    },
  };
}

const ServicesPage = async (props: { params: Promise<{ lang: Locale }> }) => {
  const { lang } = await props.params;
  const safeLang = VALID_LOCALES.includes(lang) ? lang : 'uz';
  const dictionary = await getDictionary(safeLang);

  const carWrap = dictionary.carWrapPage;
  const [posm, directory] = await Promise.all([
    getPublishedSection(safeLang, 'posmPage', posmByLang[safeLang]), solutionDirectory(safeLang),
  ]);

  const currency = dictionary.serviceFacts?.currency ?? '';
  const overview = dictionary.servicesPage.overview;
  const seo = dictionary.servicesPage.seo;

  return (
    <div className="flex-grow">
      <ServiceJsonLd
        lang={safeLang}
        path="/xizmatlar"
        name={overview.title}
        description={fillOverviewTokens(seo.description, safeLang, currency)}
        faqs={buildOverviewFaqs(safeLang, overview, currency)}
        faqLang={safeLang}
      />
      <XizmatlarHero
        lang={safeLang}
        dictionary={dictionary.websiteDevelopment}
        designServices={[
          {
            id: 'car-wrap-design',
            name: carWrap.hero.eyebrow,
            lead: carWrap.hero.subtitle,
            tier: carWrap.pricing.tiers[0].name,
            price: carWrap.pricing.tiers[0].price,
          },
          {
            id: 'posm-materiallar',
            name: posm.hero.title,
            lead: posm.hero.subtitle,
            tier: posm.pricing.tiers[0].name,
            price: posm.pricing.tiers[0].price,
          },
        ]}
      />
      <div className="bg-white px-5 py-14 sm:px-8 md:py-20">
        <FreeOffer kind="diagnostics" placement="xizmatlar" lang={safeLang} />
      </div>
      <AtMarquee lang={safeLang} />
      <AtManifesto lang={safeLang} />
      <XizmatlarServices lang={safeLang} />
      <SolutionDirectory lang={safeLang} {...directory} />
      <ServicesOverview lang={safeLang} copy={overview} currency={currency} />
      <XizmatlarFinalCta lang={safeLang} />
    </div>
  );
};

export default ServicesPage;
