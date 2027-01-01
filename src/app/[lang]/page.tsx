import '../home.css';

import HomeComponent from '@/components/home-component';
import CookieConsentBanner from '@/components/cookie-consent-banner';
import MobileNavBar from '@/components/layout/mobile-nav-bar';
import AtServices from '@/components/sections/at-services';
import AtPriceStrip from '@/components/sections/at-price-strip';
import SolutionDirectory from '@/components/solutions/solution-directory';
import { solutionDirectory } from '@/lib/solutions/catalog';
import { getDictionary, Locale } from '@/lib/dictionaries';
import { Metadata } from 'next';
import { fetchComparisons } from '@/lib/data/comparisons';
import { fetchTestimonials } from '@/lib/data/testimonials';
import { fetchPortfolioList } from '@/lib/data/portfolio';
import { selectHomePortfolioProjects } from '@/lib/portfolio-presentation';
import { safeJsonStringify } from '@/lib/security';
import {
  getLocalizedAbsoluteUrl,
  getLocaleAlternates,
  locales,
} from '@/lib/i18n/locale';
import { ORGANIZATION_ID, SITE_URL } from '@/lib/seo';
import { fetchHomeContent } from '@/lib/data/home';
import { fetchBrands } from '@/lib/data/brands';
import type { PortfolioProject } from '@/lib/portfolio-fallbacks';

export const revalidate = 86400;

type Props = {
  params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
  return ['uz', 'ru', 'en', 'zh'].map((lang) => ({ lang }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang: rawLang } = await props.params;
  const lang = (locales.includes(rawLang as Locale) ? rawLang : 'uz') as Locale;
  const dictionary = await getDictionary(lang);
  const seo = dictionary.homeSeo;
  const canonical = getLocalizedAbsoluteUrl(SITE_URL, lang);

  return {
    title: { absolute: seo.title },
    description: seo.description,
    keywords: seo.keywords,
    alternates: {
      canonical,
      languages: getLocaleAlternates(SITE_URL),
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: 'website',
      url: canonical,
      locale: lang === 'uz' ? 'uz_UZ' : lang === 'ru' ? 'ru_RU' : lang === 'zh' ? 'zh_CN' : 'en_US',
      siteName: 'Jon.Branding',
      images: [{ url: '/share.jpg', width: 1200, height: 630, alt: 'Jon Branding Agency' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
      images: ['/share.jpg'],
    },
  };
}

export default async function Page(props: Props) {
  const { lang } = await props.params;

  const [dictionary, comparisons, testimonials, portfolioProjects, content, brands] = await Promise.all([
    getDictionary(lang as Locale).catch((e) => {
      console.error("Page dictionary load error, falling back to 'uz':", e);
      return getDictionary('uz');
    }),
    fetchComparisons(lang),
    fetchTestimonials(lang),
    fetchPortfolioList(lang),
    fetchHomeContent(),
    fetchBrands(),
  ]);

  // Send only the visible case cards, never the complete CMS archive and galleries.
  const { gallery, ...home } = content;
  const card = ({ _id, slug, title, client, coverImage, category, publishedAt, logoAnimation }: PortfolioProject) =>
    ({ _id, slug, title, client, coverImage, category, publishedAt, logoAnimation });
  const homeProjects = selectHomePortfolioProjects(portfolioProjects, gallery).map(card);
  const heroProjects = selectHomePortfolioProjects(portfolioProjects, home.slides).map(card);

  // HomeComponent klient komponent: unga berilgan hamma narsa HTML ichidagi RSC
  // ma'lumotiga yoziladi. Butun lug'at (ru ~95 KB) o'rniga faqat bosh sahifa
  // ishlatadigan bo'limlar beriladi.
  const homeDictionary = {
    trustedBy: { eyebrow: dictionary.trustedBy.eyebrow, pause: dictionary.trustedBy.pause, resume: dictionary.trustedBy.resume },
    atelier: {
      ...dictionary.atelier,
      services_overview_link: dictionary.sitemapPage.links.services_prices,
    },
    patentCta: dictionary.patentCta,
    beforeAfter: dictionary.beforeAfter,
    processVideo: dictionary.processVideo,
    founder: dictionary.founder,
    homeInquiry: dictionary.homeInquiry,
    reviewTitles: { round: dictionary.reviewsPage.round, video: dictionary.reviewsPage.video },
  };

  const safeLang = locales.includes(lang as Locale) ? (lang as Locale) : 'uz';
  const canonical = getLocalizedAbsoluteUrl(SITE_URL, safeLang);
  const visibleFaqs: { q: string; a: string }[] = home.sections.includes('faq')
    ? dictionary.salesFlow.faq.faqs : [];
  const dedupedFaqs = Array.from(
    new Map(visibleFaqs.map((item) => [item.q.trim().toLowerCase(), item])).values(),
  );
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${canonical}#branding-answers`,
    inLanguage: safeLang,
    mainEntity: dedupedFaqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
  const webPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: dictionary.homeSeo.title,
    description: dictionary.homeSeo.description,
    inLanguage: safeLang,
    about: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': `${SITE_URL}/#website` },
    ...(visibleFaqs.length ? { mainEntity: { '@id': `${canonical}#branding-answers` } } : {}),
  };

  return (
    <>
      <script
        id="json-ld-home-webpage"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonStringify(webPageJsonLd) }}
      />
      {visibleFaqs.length > 0 && (
        <script
          id="json-ld-home-faq"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonStringify(faqJsonLd) }}
        />
      )}
      <HomeComponent
        lang={safeLang}
        dictionary={homeDictionary}
        comparisons={comparisons}
        testimonials={testimonials}
        portfolioProjects={homeProjects}
        heroProjects={heroProjects}
        home={home}
        brands={brands}
        servicesAndPrices={
          <>
            <AtServices lang={safeLang} dictionary={homeDictionary.atelier} />
            <AtPriceStrip lang={safeLang} dictionary={dictionary.priceStrip} />
          </>
        }
        solutions={<SolutionDirectory lang={safeLang} compact {...await solutionDirectory(safeLang)} />}
      />
      <MobileNavBar lang={safeLang} dictionary={dictionary.header} initiallyVisible />
      <CookieConsentBanner />
    </>
  );
}
