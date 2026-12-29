'use client';
import { DEFAULT_CONTACTS, type SiteContacts } from '@/lib/contacts';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Instagram, Linkedin, Send } from 'lucide-react';
import { Separator } from '../ui/separator';
import { FC } from 'react';
import { useMainSiteOrigin } from '@/hooks/use-main-site-origin';
import { useSalesFlow } from '@/components/website-text';
import { trackContactClick } from '@/lib/analytics';

type Dictionary = {
    contact: string;
    by_telegram: string;
    by_phone: string;
    main_page: string;
    portfolio: string;
    founder: string;
    process: string;
    faq: string;
    services: string;
    naming: string;
    brandbook: string;
    packaging_design: string;
    webDevelopment?: string;
    targeting?: string;
    logo_design: string;
    corporate_style: string;
    additional: string;
    service_prices: string;
    branding_test: string;
    brand_diagnostics: string;
    online_brief: string;
    blog: string;
    sitemap: string;
    all_rights_reserved: string;
    legal_entity: string;
    back_to_top: string;
    patent_calculator: string;
    solutions: string;
    resources: string;
    agency: string;
    contact_us: string;
    explore_work: string;
    read_blogs: string;
    privacy_policy_link: string;
    terms_of_use_link: string;
    about_us: string;
    contacts_page: string;
}

const Footer: FC<{ lang: string, dictionary: Dictionary, contacts?: SiteContacts }> = ({ lang = 'uz', dictionary, contacts = DEFAULT_CONTACTS }) => {
  const pathname = usePathname();
  const flow = useSalesFlow(lang);
  const mainSiteOrigin = useMainSiteOrigin();
  const pathnameWithoutLocale = pathname.replace(/^\/(uz|ru|en|zh)(?=\/|$)/, '') || '/';
  // Taqdimot sahifalarida sayt menyusi slaydlar ustiga tushib qoladi.
  if (pathnameWithoutLocale === '/pro-preview' || pathnameWithoutLocale === '/credentials' || pathnameWithoutLocale.startsWith('/credentials/')) return null;

  const currentYear = new Date().getFullYear();
  if (!dictionary) return null;
  const copy = dictionary;
  const getLocalizedPath = (path: string) => {
    if (path.startsWith('http') || path.startsWith('tel:') || path.startsWith('mailto:')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    if (lang === 'uz') return `${mainSiteOrigin}${cleanPath}`;
    return `${mainSiteOrigin}/${lang}${cleanPath === '/' ? '' : cleanPath}`;
  };

  return (
    <footer className="relative overflow-hidden bg-[#0a0a10] text-white [container-type:inline-size]" suppressHydrationWarning>
      <div className="relative bg-[#0a0a10] pt-16 md:pt-24">
        {/* Finch-style Vivid Background Gradient - Anchored to very bottom */}
        <div 
          className="absolute bottom-0 left-[-20%] w-[140%] h-[35%] pointer-events-none overflow-hidden select-none"
          style={{
            background: 'radial-gradient(ellipse 80% 100% at 50% 100%, rgba(38, 60, 190, 0.28) 0%, rgba(10, 10, 16, 0) 80%)',
            opacity: 0.85
          }}
        />
        
        {/* Secondary Vibrant Splash */}
        <div 
          className="absolute bottom-[-50px] right-[-10%] w-[60%] h-[20%] pointer-events-none overflow-hidden select-none"
          style={{
            background: 'radial-gradient(circle at 50% 100%, rgba(61, 58, 255, 0.62) 0%, rgba(10, 10, 16, 0) 70%)',
            filter: 'blur(80px)',
            opacity: 0.6
          }}
        />
        
        {/* Intense Corner Splash - Brighter */}
        <div className="absolute bottom-0 right-0 h-[30%] w-[100%] pointer-events-none z-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_80%_110%,rgba(44,43,245,0.22),transparent_75%)]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[2400px] px-6 sm:px-10 lg:px-[9vw]">
        {/* Top Section: Multi-Column Grid (Finch.design style) */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 mb-12 md:grid-cols-3 md:mb-16 lg:grid-cols-5 lg:gap-x-10 lg:mb-20">
          {/* Services */}
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">{copy.services}</h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link href={getLocalizedPath('/xizmatlar/neyming')} className="hover:text-white transition-colors">{copy.naming}</Link></li>
              <li><Link href={getLocalizedPath('/xizmatlar/logo-dizayni')} className="hover:text-white transition-colors">{copy.logo_design}</Link></li>
              <li><Link href={getLocalizedPath('/xizmatlar/firmenniy-stil')} className="hover:text-white transition-colors">{copy.corporate_style}</Link></li>
              <li><Link href={getLocalizedPath('/xizmatlar/brandbook')} className="hover:text-white transition-colors">{copy.brandbook}</Link></li>
            </ul>
          </div>

          {/* Solutions / Packaging */}
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">{copy.solutions}</h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link href={getLocalizedPath('/xizmatlar/qadoq-dizayni')} className="hover:text-white transition-colors">{copy.packaging_design}</Link></li>
              {copy.webDevelopment && (
                <li><Link href={getLocalizedPath('/xizmatlar/veb-sayt')} className="hover:text-white transition-colors">{copy.webDevelopment}</Link></li>
              )}
              {copy.targeting && (
                <li><Link href={getLocalizedPath('/xizmatlar/targeting')} className="hover:text-white transition-colors">{copy.targeting}</Link></li>
              )}
              <li><Link href={getLocalizedPath('/narxlar')} className="hover:text-white transition-colors">{copy.service_prices}</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">{copy.resources}</h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link href={getLocalizedPath('/blog')} className="hover:text-white transition-colors">{copy.blog}</Link></li>
              <li><Link href={getLocalizedPath('/online-brief')} className="hover:text-white transition-colors">{copy.online_brief}</Link></li>
              <li><Link href={getLocalizedPath('/diagnostika')} className="hover:text-white transition-colors">{copy.brand_diagnostics}</Link></li>
              <li><Link href={getLocalizedPath('/checklist')} className="hover:text-white transition-colors">{lang === 'uz' ? 'Brending chek-listi' : lang === 'ru' ? 'Чек-лист по брендингу' : lang === 'zh' ? '品牌清单' : 'Branding Checklist'}</Link></li>
              <li><Link href={getLocalizedPath('/xizmatlar/patent-kalkulyatori')} className="hover:text-white transition-colors">{copy.patent_calculator}</Link></li>
              <li><Link href={getLocalizedPath('/sitemap')} className="hover:text-white transition-colors">{copy.sitemap}</Link></li>
            </ul>
          </div>

          {/* Agency */}
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">{copy.agency}</h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link href={getLocalizedPath('/#ishlar')} className="hover:text-white transition-colors">{copy.portfolio}</Link></li>
              <li><Link href={getLocalizedPath('/#founder')} className="hover:text-white transition-colors">{copy.founder}</Link></li>
              <li><Link href={getLocalizedPath('/haqimizda')} className="hover:text-white transition-colors">{copy.about_us}</Link></li>
              <li><Link href={getLocalizedPath('/aloqa')} className="hover:text-white transition-colors">{copy.contacts_page}</Link></li>
              <li><Link href={getLocalizedPath('/#savol')} className="hover:text-white transition-colors">{copy.faq}</Link></li>
            </ul>
          </div>

          {/* Hire Us Section */}
          <div className="col-span-2 space-y-8 md:col-span-1">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">{copy.contact_us}</h3>
              <div className="space-y-4">
                <a 
                  data-oisha-phone=""
                  href={`tel:${contacts.phoneE164}`}
                  onClick={() => trackContactClick('phone', 'footer')}
                  className="inline-flex items-center justify-center whitespace-nowrap px-3 sm:px-6 py-3 border border-white/20 rounded-full text-xs sm:text-sm font-medium hover:bg-white hover:text-[#0a0a10] transition duration-300 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {contacts.phoneDisplay}
                </a>
                <button type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('openContactModal', { detail: { source: 'footer_team', intent: 'project' } }))}
                  className="inline-flex items-center justify-center whitespace-nowrap px-4 py-3 bg-[#2554FF] rounded-full text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors duration-300 w-full gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Send size={16} /> {flow.team}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <Link 
                href={getLocalizedPath('/#ishlar')}
                className="text-xs font-bold text-[#8f9cff] hover:text-white flex items-center gap-2 uppercase tracking-widest transition-colors"
              >
                {copy.explore_work}
              </Link>
              <Link 
                href={getLocalizedPath('/blog')}
                className="text-xs font-bold text-[#8f9cff] hover:text-white flex items-center gap-2 uppercase tracking-widest transition-colors"
              >
                {copy.read_blogs}
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Links */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 py-10 border-t border-white/10 mt-6 relative z-10">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-[11px] text-gray-400 uppercase tracking-tight font-medium">
            <span>&copy; {currentYear} Jon.Branding Agency. {copy.all_rights_reserved}</span>
            <span className="text-white/10 px-1">/</span>
            <Link href={getLocalizedPath('/privacy')} className="hover:text-white transition-colors py-2 inline-flex items-center min-h-[44px]">
              {copy.privacy_policy_link}
            </Link>
            <span className="text-white/10 px-1">/</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-cookie-settings'))}
              className="uppercase hover:text-white transition-colors py-2 inline-flex items-center min-h-[44px]"
            >
              {lang === 'uz' ? 'Cookie sozlamalari' : lang === 'ru' ? 'Настройки cookie' : lang === 'zh' ? 'Cookie 设置' : 'Cookie settings'}
            </button>
            <span className="text-white/10 px-1">/</span>
            <Link href={getLocalizedPath('/terms')} className="hover:text-white transition-colors py-2 inline-flex items-center min-h-[44px]">
              {copy.terms_of_use_link}
            </Link>
            <p className="basis-full text-center md:text-left normal-case">{copy.legal_entity}</p>
          </div>


          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <a href={contacts.instagramUrl} target="_blank" rel="noopener noreferrer" className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href={contacts.telegramChannelUrl} target="_blank" rel="noopener noreferrer" className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background" aria-label="Telegram Channel">
                <Send size={20} />
              </a>
              <a href="https://www.linkedin.com/in/baxtiyorjongaziyev/" target="_blank" rel="noopener noreferrer" className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background" aria-label="LinkedIn">
                <Linkedin size={20} />
              </a>
            </div>
            
            <Separator orientation="vertical" className="h-4 bg-white/10 hidden sm:block" />

          </div>
        </div>
        </div>

        <div data-footer-wordmark-frame="" aria-hidden="true" className="relative z-10 select-none pointer-events-none mt-14 h-[24vw] md:h-[calc(13.9265cqw+4rem+var(--footer-cta-half-height,35px)+env(safe-area-inset-bottom))] w-full overflow-hidden px-[1%] sm:mt-20 lg:mt-28">
          <img
            src="/assets/logos/jon-white.svg"
            data-footer-wordmark=""
            alt=""
            width={560}
            height={159}
            className="block h-auto w-full opacity-95"
            loading="lazy"
          />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
