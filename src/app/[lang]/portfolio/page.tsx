import type { Metadata } from 'next';
import '../../home.css';
import '@/styles/jon.css';
import { fetchPortfolioList } from '@/lib/data/portfolio';
import { portfolioCard } from '@/lib/portfolio-card';
import { getDictionary, type Locale } from '@/lib/dictionaries';
import PortfolioListClient from '@/components/portfolio-list-client';
import { getPageAlternates } from '@/lib/seo';

export const revalidate = 21600;

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;

  const titles = {
    uz: 'Muvaffaqiyatli Keyslar va Portfolio',
    ru: 'Портфолио и Кейсы',
    en: 'Case Studies and Portfolio',
    zh: '成功案例与作品集',
  };

  const descriptions = {
    uz: "Markaziy Osiyodagi premium brendlar uchun ishlab chiqilgan brend-strategiyalar, logotip, firma uslubi va sotuvchi qadoq dizayni keyslari.",
    ru: "Реальные кейсы брендинга, дизайна упаковки и логотипов для лидеров рынка в Центральной Азии с окупаемостью инвестиций.",
    en: "Real-world branding, packaging, and logo design case studies for market leaders in Central Asia with proven ROI.",
    zh: "中亚市场领导者的真实品牌、包装和标志设计案例研究，具有经证实的投资回报率。",
  };

  const alternates = getPageAlternates(safeLang, '/portfolio');

  return {
    title: titles[safeLang] || titles.uz,
    description: descriptions[safeLang] || descriptions.uz,
    alternates,
    openGraph: {
      title: titles[safeLang] || titles.uz,
      description: descriptions[safeLang] || descriptions.uz,
      type: 'website',
      url: alternates.canonical,
      locale: safeLang === 'uz' ? 'uz_UZ' : safeLang === 'ru' ? 'ru_RU' : safeLang === 'zh' ? 'zh_CN' : 'en_US',
      siteName: 'Jon.Branding',
      images: [{ url: '/share.jpg', width: 1200, height: 630, alt: 'Jon Branding Portfolio' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: titles[safeLang] || titles.uz,
      description: descriptions[safeLang] || descriptions.uz,
      images: ['/share.jpg'],
    },
  };
}

export default async function PortfolioPage(props: Props) {
  const { lang } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;

  const [dictionary, projects] = await Promise.all([
    getDictionary(safeLang).catch(() => getDictionary('uz')),
    fetchPortfolioList(safeLang),
  ]);

  return (
    <div className="portfolio-index jon">
      <div className="home-wrap">
        <PortfolioListClient
          projects={projects.map(portfolioCard)}
          lang={safeLang}
          dictionary={{
            title: dictionary.header.portfolio,
            filterLabel: dictionary.header.services,
            filters: dictionary.atelier.gallery_filters,
            ctaTitle: dictionary.salesFlow.portfolioCtaTitle,
            ctaText: dictionary.salesFlow.portfolioCtaText,
            ctaButton: dictionary.salesFlow.consultation,
          }}
        />
      </div>
    </div>
  );
}
