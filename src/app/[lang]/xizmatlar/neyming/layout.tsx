import type { Metadata } from 'next';
import { FC, ReactNode } from 'react';
import { getDictionary, Locale } from '@/lib/dictionaries';
import { getPageAlternates, pageTitle } from '@/lib/seo';
import { fillServiceTokens } from '@/lib/service-pages/localized-facts';

type Props = {
  children: ReactNode;
  params: Promise<{ lang: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang: rawLang } = await props.params;
  const lang = rawLang as Locale;
  const dict = await getDictionary(lang);
  const raw = dict.namingPage?.metadata || {
    title: "Naming Services",
    description: "Professional naming for your brand",
    keywords: "naming, brand name, branding"
  };
  const currency = dict.serviceFacts?.currency ?? '';
  const fill = (v?: string) => (v ? fillServiceTokens(v, lang, 'naming', currency) : v);
  const t = { title: fill(raw.title) as string, description: fill(raw.description) as string, keywords: fill(raw.keywords) };

  const alternates = getPageAlternates(lang, '/xizmatlar/neyming');

  return {
    metadataBase: new URL('https://www.jonbranding.uz'),
    title: pageTitle(t.title),
    description: t.description,
    keywords: t.keywords,
    openGraph: {
      title: t.title,
      description: t.description,
      url: alternates.canonical,
      siteName: 'Jon.Branding',
      images: [
        {
          url: '/share.jpg',
          width: 1200,
          height: 630,
          alt: t.description,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t.title,
      description: t.description,
      images: ['/share.jpg'],
    },
    alternates,
  };
}

const NamingLayout: FC<Readonly<Props>> = ({ children }) => {
  return <>{children}</>;
}

export default NamingLayout;
