
import { Metadata } from 'next';
import Link from 'next/link';
import { getDictionary, Locale } from '@/lib/dictionaries';
import { getPageAlternates, pageTitle } from '@/lib/seo';
import { solutionLinks } from '@/lib/solutions/catalog';
import { getLocalizedPath } from '@/lib/i18n/locale';
import { Home, List, PenSquare, Rss, Settings, Package, BrainCircuit, ScanText, Paintbrush, Fingerprint, Book, Truck, Target } from 'lucide-react';
import fs from 'fs';
import path from 'path';

type Props = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const safeLang = (['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz') as Locale;
  const titles: Record<string, string> = {
    uz: 'Sayt xaritasi | Jon.Branding',
    ru: 'Карта сайта | Jon.Branding',
    en: 'Sitemap | Jon.Branding',
    zh: '网站地图 | Jon.Branding',
  };
  return { title: pageTitle(titles[safeLang] || titles.uz), alternates: getPageAlternates(safeLang, '/sitemap') };
}

function getSitemapBlogPosts(lang: string) {
  try {
    const dir = path.join(process.cwd(), 'src/posts', ['uz', 'ru', 'en', 'zh'].includes(lang) ? lang : 'uz');
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(fileName => {
      const slug = fileName.replace(/\.md$/, '');
      const content = fs.readFileSync(path.join(dir, fileName), 'utf8');
      const title = content.startsWith('---') ? content.split('---')[1]?.split('\n').find(l => l.startsWith('title:'))?.replace(/^title:\s*/,'').replace(/^["']|["']$/g,'').trim() : slug;
      return { slug, title: title || slug };
    }).sort((a, b) => a.slug.localeCompare(b.slug));
  } catch { return []; }
}

const SitemapPage = async (props: Props) => {
  const { lang } = await props.params;
  const sortedPosts = getSitemapBlogPosts(lang);
  const dictionary = await getDictionary(lang as Locale);
  
  const t = dictionary.sitemapPage || {
    sections: {
        main: 'Asosiy bo\'limlar',
        services: 'Xizmatlar',
        blog: 'Blog maqolalari'
    },
    links: {
        home: 'Bosh sahifa',
        quiz: 'Brending testi',
        portfolio: 'Portfolio',
        process: 'Ishlash tartibi',
        faq: 'Savol-javoblar',
        naming: 'Neyming',
        logo_design: 'Logotip dizayni',
        corporate_style: 'Firma uslubi',
        brandbook: 'Brendbuk',
        packaging_design: 'Qadoq dizayni',
        car_wrap_design: 'Creative Car Wrap Design',
        targeting: 'Targeting reklama',
        services_prices: 'Xizmatlar va narxlar',
        brand_strategy: 'Brend strategiyasi',
        patent_calculator: 'Patent kalkulyatori',
        marketplace_cover: 'Sotuvchi kartochka dizayni'
    }
  };

  const sections = [
    {
      title: t.sections?.main || 'Asosiy bo\'limlar',
      icon: Home,
      links: [
        { href: '/', label: t.links?.home || 'Bosh sahifa' },
        { href: '/diagnostika', label: t.links?.diagnostika },
        { href: '/quiz', label: t.links?.quiz || 'Brending testi' },
        { href: '/#portfolio', label: t.links?.portfolio || 'Portfolio' },
        { href: '/#process', label: t.links?.process || 'Ishlash tartibi' },
        { href: '/#faq', label: t.links?.faq || 'Savol-javoblar' },
      ],
    },
    {
      title: t.sections?.services || 'Xizmatlar',
      icon: Settings,
      links: [
        { href: '/xizmatlar/neyming', label: t.links?.naming || 'Neyming', icon: ScanText },
        { href: '/xizmatlar/logo-dizayni', label: t.links?.logo_design || 'Logotip dizayni', icon: Fingerprint },
        { href: '/xizmatlar/firmenniy-stil', label: t.links?.corporate_style || 'Firma uslubi', icon: Paintbrush },
        { href: '/xizmatlar/brandbook', label: t.links?.brandbook || 'Brendbuk', icon: Book },
        { href: '/xizmatlar/qadoq-dizayni', label: t.links?.packaging_design || 'Qadoq dizayni', icon: Package },
        { href: '/xizmatlar/car-wrap-design', label: t.links?.car_wrap_design || 'Creative Car Wrap Design', icon: Truck },
        { href: '/xizmatlar/veb-sayt', label: dictionary.websiteDevelopment.title, icon: Target },
        { href: '/xizmatlar/targeting', label: t.links?.targeting || 'Targeting reklama', icon: Target },
        { href: '/xizmatlar', label: t.links?.services_prices || 'Xizmatlar va narxlar', icon: List },
        { href: '/brand-strategy', label: t.links?.brand_strategy || 'Brend strategiyasi', icon: BrainCircuit },
        { href: '/xizmatlar/patent-kalkulyatori', label: t.links?.patent_calculator || 'Patent kalkulyatori', icon: PenSquare },
        ...(await solutionLinks(lang as Locale)).map(link => ({ ...link, icon: List })),
      ],
    },
    {
      title: t.sections?.blog || 'Blog maqolalari',
      icon: Rss,
      links: sortedPosts.map(post => ({ href: `/blog/${post.slug}`, label: post.title })),
    },
  ];

  return (
    <div className="flex-grow bg-white" suppressHydrationWarning>
      <section className="py-20 sm:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-dark-blue">
              {t.title || 'Sayt xaritasi'}
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg md:text-xl text-gray-700">
              {t.subtitle || 'Barcha sahifalar haqida umumiy ma\'lumot.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sections.map((section, index) => (
              <div key={index} className="bg-secondary/50 p-8 rounded-2xl shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <section.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                    <h2 className="text-2xl font-bold text-dark-blue">{section.title}</h2>
                </div>
                <ul className="space-y-3">
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <Link
                        href={getLocalizedPath(lang as Locale, link.href)}
                        className="group flex items-start gap-2 text-gray-700 hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary rounded-sm"
                        aria-label={link.label}
                      >
                        {link && 'icon' in link && link.icon && (
                          <link.icon className="h-5 w-5 mt-0.5 text-gray-400 group-hover:text-primary transition-colors flex-shrink-0" aria-hidden="true" />
                        )}
                        <span className="flex-grow">{link.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default SitemapPage;
