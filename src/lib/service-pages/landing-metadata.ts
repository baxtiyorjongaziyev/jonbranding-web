import type { Metadata } from 'next';
import type { Locale } from '@/lib/dictionaries';
import { pageTitle } from '@/lib/seo';

type LandingMeta = { title: string; description: string; keywords?: string | string[] };

const OG_IMAGE = '/images/cms/og-image-v2.jpeg';

/** Oddiy landing sahifalar (POSM, car-wrap) uchun umumiy metadata: hreflang, OG, Twitter. */
export function toLandingLocale(lang: string): Locale {
  return (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;
}

/** `alternates` sahifaning o'zida getPageAlternates(...) bilan beriladi (canonical.test shuni tekshiradi). */
export function buildLandingMetadata(
  lang: string,
  path: string,
  metadata: LandingMeta,
  alternates: Metadata['alternates'],
): Metadata {
  const locale = toLandingLocale(lang);
  const canonicalUrl =
    locale === 'uz' ? `https://www.jonbranding.uz${path}` : `https://www.jonbranding.uz/${locale}${path}`;

  return {
    title: pageTitle(metadata.title),
    description: metadata.description,
    keywords: metadata.keywords,
    alternates,
    openGraph: {
      title: metadata.title,
      description: metadata.description,
      url: canonicalUrl,
      siteName: 'Jon.Branding',
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: metadata.title }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: metadata.title,
      description: metadata.description,
      images: [OG_IMAGE],
    },
  };
}
