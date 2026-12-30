import Script from 'next/script';
import { Hanken_Grotesk, Instrument_Serif, JetBrains_Mono, Inter_Tight, Cormorant_Garamond } from 'next/font/google';
import { Suspense, type ReactNode } from 'react';

import type { Metadata, Viewport } from 'next';
import '../globals.css';
import '../atelier.css';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { SiteContactProvider } from '@/components/site-contact-context';
import { getSiteContacts } from '@/lib/site-contacts';
import { getDictionary, Locale } from '@/lib/dictionaries';
import { safeJsonStringify } from '@/lib/security';
import { locales, defaultLocale } from '@/lib/i18n/locale';
import { getSiteEntityGraph } from '@/lib/seo';
import { WebsiteText } from '@/components/website-text';
import { getPublishedText } from '@/lib/data/website-text';
import MainLayout from '@/components/layout/main-layout';
import { ANALYTICS_CONSENT } from '@/lib/analytics/consent';
import { DEFAULT_GA_MEASUREMENT_ID } from '@/lib/analytics/google-tag';
import { getAnalyticsLoaderScript } from '@/lib/analytics/loader-script';
import OishaPhoneSync from '@/components/layout/oisha-callback-script';
import NoncedScript from '@/components/layout/nonced-script';
import LeadAttributionCapture from '@/components/layout/lead-attribution-capture';


const BASE_URL = 'https://www.jonbranding.uz';
const OG_IMAGE_URL = '/images/cms/og-image-v2.jpeg';

// Pre-render public locale routes instead of spending Free Worker CPU on SSR.
// Do not force-static: authenticated child routes must retain their cookie checks.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-hanken',
  display: 'swap',
});

const interTight = Inter_Tight({
  subsets: ['latin', 'cyrillic'],
  weight: 'variable',
  preload: false,
  variable: '--font-sans-tight',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  preload: false,
  variable: '--font-serif',
  display: 'swap',
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin', 'cyrillic'],
  weight: 'variable',
  preload: false,
  style: ['normal', 'italic'],
  variable: '--font-serif-cyrillic',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: 'variable',
  preload: false,
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#2554FF',
};

const ogLocales = {
  uz: 'uz_UZ',
  ru: 'ru_RU',
  en: 'en_US',
  zh: 'zh_CN',
} satisfies Record<Locale, string>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const safeLang = locales.includes(lang as Locale) ? (lang as Locale) : defaultLocale;
  const dictionary = await getDictionary(safeLang);
  return {
    metadataBase: new URL(BASE_URL),
    title: {
      default: dictionary.meta?.title || "Jon.Branding | Professional Brending Agentligi",
      template: "%s | Jon.Branding"
    },

    description: dictionary.meta?.description || "Biznesingiz uchun neyming, logotip va brendbuk dizayni — Jon.Branding.",
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: [
        { url: '/apple-touch-icon-v2.png', sizes: '180x180', type: 'image/png' },
      ],
    },
    manifest: '/manifest.json',
    appleWebApp: {
      capable: true,
      statusBarStyle: 'black-translucent',
      title: 'JonBranding',
    },
    openGraph: {
      type: 'website',
      locale: ogLocales[safeLang],
      siteName: 'Jon.Branding',
      images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: 'Jon Branding Agency' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: dictionary.meta?.title || "Jon.Branding | Professional Brending Agentligi",
      description: dictionary.meta?.description || "Biznesingiz uchun neyming, logotip va brendbuk dizayni — Jon.Branding.",
      images: [OG_IMAGE_URL],
    },
    // canonical, hreflang va og:url bu yerda berilmaydi: layout'dagi qiymat
    // o'zinikini bermagan har bir sahifaga meros o'tib, portfolio va boshqa
    // sahifalarni Google uchun bosh sahifaning nusxasiga aylantirgan edi.
    // Har bir sahifa `getPageAlternates` (src/lib/seo.ts) bilan o'zinikini beradi.
  };
}

type Props = {
  children: ReactNode;
  params: Promise<{ lang: string }>;
};

export default async function LocalizedLayout({ children, params }: Props) {
  const { lang: rawLang } = await params;
  const lang = locales.includes(rawLang as Locale) ? (rawLang as Locale) : defaultLocale;
  let dictionary;
  try {
    dictionary = await getDictionary(lang as Locale);
  } catch (e) {
    console.error("Layout dictionary load error:", e);
    // Provide a minimum shape to prevent crash
    dictionary = await getDictionary('uz');
  }

  const [contacts, edits] = await Promise.all([getSiteContacts(), getPublishedText(lang)]);
  const tabNotificationMessage = dictionary.layout?.tabNotificationMessage;

  return (
    <html lang={lang} className={`${hankenGrotesk.variable} ${instrumentSerif.variable} ${cormorantGaramond.variable} ${jetbrainsMono.variable} ${interTight.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.sanity.io" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <link rel="dns-prefetch" href="https://player.vimeo.com" />
        <link rel="dns-prefetch" href="https://f.vimeocdn.com" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="JonBranding" />
        <meta name="facebook-domain-verification" content="5sqitrbg3tvovrzv2jfyro5i9m5iym" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Jon.Branding Blog"
          href={`${BASE_URL}/feed.xml`}
        />
      </head>
      <body className={`${hankenGrotesk.variable} font-body bg-brand-paper antialiased`} suppressHydrationWarning>
        <LeadAttributionCapture />
        <a href="#main-content" className="skip-link">
          {dictionary.layout?.skipToMainContent ?? 'Skip to main content'}
        </a>
        {/* JSON-LD oddiy <script>: next/script uni faqat brauzerda qo'shadi, JS'siz botlar ko'rmaydi.
            <head>da emas: Google first-party skripti u yerga tugun qo'shadi, hydration siljiydi (React #418). */}
        <script
          id="json-ld-site-entity-graph"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonStringify(getSiteEntityGraph(lang, contacts)),
          }}
        />
        {/* FAQPage bu yerda yo'q: savollar faqat FAQ ko'rinadigan sahifalarda (bosh sahifa) beriladi.
            AggregateRating olib tashlandi: o'z saytidagi o'z-o'ziga reyting Google qoidalariga zid. */}
        <NoncedScript id="analytics-delayed-load" strategy="lazyOnload">
          {getAnalyticsLoaderScript({
            gtmId: 'GTM-5GRQBW84',
            gaId: process.env.NEXT_PUBLIC_GA_ID || DEFAULT_GA_MEASUREMENT_ID,
            adsId: process.env.NEXT_PUBLIC_ADS_CONVERSION_ID || 'AW-389056476',
          })}
        </NoncedScript>

        
        <SiteContactProvider contacts={contacts}>
        <WebsiteText lang={lang} edits={edits}>
        <MainLayout
          headerDictionary={dictionary.header}
          pwaDictionary={(dictionary as any).pwa}
          lang={lang}
          stickyCtaLabel={dictionary.header?.free_consultation || 'Contact us'}
          tabNotificationMessage={tabNotificationMessage}
        >
          <Header lang={lang} dictionary={dictionary.header} />
          
          <main id="main-content" tabIndex={-1} className="flex-grow outline-none">
            {children}
          </main>
        <Footer lang={lang} dictionary={dictionary.footer} contacts={contacts} />
          {/* Yandex.Metrika counter */}
        <NoncedScript id="yandex-metrika" strategy="lazyOnload">
          {`
if(${ANALYTICS_CONSENT}.test(document.cookie)){(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');ym(91628105,'init',{webvisor:true,clickmap:true,ecommerce:"dataLayer",referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true})}
          `}
        </NoncedScript>
        {/* Yandex <noscript> pikseli yo'q: skript rozilikni tekshiradi, JS'siz mehmon esa rozilik bera olmaydi. */}
        </MainLayout>
        </WebsiteText>
        </SiteContactProvider>
        {/* Oisha "Sizga qo'ng'iroq qilamiz" vidjeti + call tracking. Hydration'dan
            keyin yuklanadi: vidjet qo'shgan DOM React tomonidan o'chirilmasin. Layout sahifa almashganda
            qayta chizilmaydi. Rang — brend Cobalt (#1B4DFF); vidjet faqat uz/ru tillarini
            qo'llaydi. O'ng pastda Oisha AI chat bor, shuning uchun tugma chapda. */}
        {/* Vidjet faqat uz/ru tillarini biladi: en/zh mehmonga ruscha forma ochilardi.
            U yerda skript yuklanmaydi va `data-oisha-callback` tugmalar o'z tilidagi sayt
            formasini ochadi (client-enhancements zaxira yo'li; konversiya auditi, K-3). */}
        {(lang === 'uz' || lang === 'ru') && (
          <Script
            id="oisha-callback-widget"
            strategy="afterInteractive"
            src="https://oisha.jonbranding.uz/api/callback-widget.js"
            data-color="#2554FF"
            data-lang={lang}
            data-call-tracking="1"
            data-position="left"
          />
        )}
        <Suspense fallback={null}>
          <OishaPhoneSync />
        </Suspense>
      </body>
    </html>
  );
}
