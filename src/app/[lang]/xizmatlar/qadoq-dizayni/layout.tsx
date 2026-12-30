
import type { Metadata } from 'next';
import { FC, ReactNode } from 'react';
import { getDictionary, Locale } from '@/lib/dictionaries';
import { pageTitle } from '@/lib/seo';
import { fillServiceTokens } from '@/lib/service-pages/localized-facts';

type Props = {
  children: ReactNode;
  params: Promise<{ lang: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const dict = await getDictionary(lang as Locale);
  const raw = dict.packagingPage?.metadata || { 
    title: "Packaging Design", 
    description: "Strategic packaging design",
    keywords: "packaging design, product packaging"
  };
  const currency = dict.serviceFacts?.currency ?? '';
  const fill = (v?: string) => (v ? fillServiceTokens(v, lang, 'packaging', currency) : v);
  const t = { title: fill(raw.title) as string, description: fill(raw.description) as string, keywords: fill(raw.keywords) };

  const canonicalUrl = `https://www.jonbranding.uz/${lang === 'uz' ? '' : lang + '/'}xizmatlar/qadoq-dizayni`;

  return {
    metadataBase: new URL('https://www.jonbranding.uz'),
    title: pageTitle(t.title),
    description: t.description,
    keywords: t.keywords,
    openGraph: {
      title: t.title,
      description: t.description,
      url: canonicalUrl,
      siteName: 'Jon.Branding',
      images: [
        {
          url: '/images/cms/og-image-v2.jpeg',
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
      images: ['/images/cms/og-image-v2.jpeg'],
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'uz': 'https://www.jonbranding.uz/xizmatlar/qadoq-dizayni',
        'ru': 'https://www.jonbranding.uz/ru/xizmatlar/qadoq-dizayni',
        'en': 'https://www.jonbranding.uz/en/xizmatlar/qadoq-dizayni',
        'zh': 'https://www.jonbranding.uz/zh/xizmatlar/qadoq-dizayni',
      },
    },
  };
}

const QadoqDizayniLayout: FC<Readonly<Props>> = ({ children }) => {
  return <>{children}</>;
}

export default QadoqDizayniLayout;
