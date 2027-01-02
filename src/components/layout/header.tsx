'use client';

import { FC, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSiteContacts } from '@/components/site-contact-context';
import { Logo } from '@/components/icons/logo';
import { cn } from '@/lib/utils';
import { trackEvent } from '@/lib/analytics';
import { DesktopNav } from './header-desktop-nav';
import { MobileMenu } from './header-mobile-menu';
import { useMainSiteOrigin } from '@/hooks/use-main-site-origin';

type Dictionary = {
  home: string;
  navigation: string;
  reviews: string;
  allServices: string;
  consultation_short: string;
  brand_strategy: string;
  brand_strategy_desc: string;
  portfolio: string;
  online_brief: string;
  founder: string;
  process: string;
  blog: string;
  about: string;
  contacts: string;
  services: string;
  naming: string;
  naming_desc: string;
  logo_design: string;
  logo_design_desc: string;
  patent?: string;
  patent_desc?: string;
  patent_calculator?: string;
  patent_calculator_desc?: string;
  brandbook: string;
  brandbook_desc: string;
  corporate_style: string;
  corporate_style_desc: string;
  packaging_design: string;
  packaging_design_desc: string;
  webDevelopment?: string;
  targeting?: string;
  webDevelopment_desc?: string;
  targeting_desc?: string;
  services_and_prices: string;
  prices: string;
  services_and_prices_desc: string;
  contact_by_phone: string;
  contact_by_telegram: string;
  free_consultation: string;
  open_menu: string;
  close_menu: string;
  install_app: string;
  install_app_hint: string;
  switch_lang: string;
  urgencyBadge?: string;
};

const Header: FC<{ lang: string; dictionary: Dictionary }> = ({ lang = 'uz', dictionary }) => {
  const pathname = usePathname();
  const contacts = useSiteContacts();
  const mainSiteOrigin = useMainSiteOrigin();
  const [visible, setVisible] = useState(true);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isSystemDark, setIsSystemDark] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    setIsSystemDark(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsSystemDark(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const prevScrollYRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    prevScrollYRef.current = window.scrollY;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const latest = window.scrollY;
      setScrolled(latest > 5);
      const previous = prevScrollYRef.current;
      prevScrollYRef.current = latest;
      const diff = Math.abs(latest - previous);
      if (isMobileMenuOpen || latest <= 80) {
        setVisible(true);
      } else if (latest > previous && diff > 10) {
        setVisible(false);
      } else if (latest < previous && diff > 5) {
        setVisible(true);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isMobileMenuOpen]);

  const handleContactClick = () => {
    setMobileMenuOpen(false);
    window.dispatchEvent(
      new CustomEvent('openContactModal', {
        detail: { section: 'header', ctaText: dictionary.free_consultation, source: 'header', via: 'oisha' },
      })
    );
  };

  const handleLinkClick = (label: string) => {
    setMobileMenuOpen(false);
    trackEvent({ action: 'nav_click', category: 'Navigation', label });
  };

  const getLocalizedPath = (path: string) => {
    if (path.startsWith('http') || path.startsWith('tel:') || path.startsWith('mailto:')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    if (lang === 'uz') return `${mainSiteOrigin}${cleanPath}`;
    return `${mainSiteOrigin}/${lang}${cleanPath === '/' ? '' : cleanPath}`;
  };

  if (!dictionary) return null;

  const pathnameWithoutLocale = (pathname || '').replace(/^\/(uz|ru|en|zh)(?=\/|$)/, '') || '/';
  // Taqdimot sahifalarida sayt menyusi slaydlar ustiga tushib qoladi.
  if (pathnameWithoutLocale === '/pro-preview' || pathnameWithoutLocale === '/credentials' || pathnameWithoutLocale.startsWith('/credentials/')) return null;

  const isShowcase = pathnameWithoutLocale === '/' || /^\/(?:otzivlar|portfolio(?:\/[^/]+)?)\/?$/.test(pathnameWithoutLocale);
  const isPricing = /^\/narxlar\/?$/.test(pathnameWithoutLocale);
  const isAvansPage = pathnameWithoutLocale === '/avans';
  const isDarkPage = isAvansPage && isSystemDark;

  const useDarkHeaderText = !isDarkPage;

  const pricesHref = getLocalizedPath('/narxlar');
  const servicesHref = getLocalizedPath('/xizmatlar');
  const navItems = [
    { href: getLocalizedPath('/portfolio'), label: dictionary.portfolio },
    { href: getLocalizedPath('/otzivlar'), label: dictionary.reviews },
    { href: getLocalizedPath('/haqimizda'), label: dictionary.about, secondary: true },
    { href: getLocalizedPath('/aloqa'), label: dictionary.contacts, secondary: true },
  ];

  const services = [
    { title: dictionary.naming, href: getLocalizedPath('/xizmatlar/neyming'), description: dictionary.naming_desc },
    { title: dictionary.logo_design, href: getLocalizedPath('/xizmatlar/logo-dizayni'), description: dictionary.logo_design_desc },
    { title: dictionary.corporate_style, href: getLocalizedPath('/xizmatlar/firmenniy-stil'), description: dictionary.corporate_style_desc },
    { title: dictionary.brandbook, href: getLocalizedPath('/xizmatlar/brandbook'), description: dictionary.brandbook_desc },
    { title: dictionary.packaging_design, href: getLocalizedPath('/xizmatlar/qadoq-dizayni'), description: dictionary.packaging_design_desc },
    ...(dictionary.webDevelopment
      ? [{ title: dictionary.webDevelopment, href: getLocalizedPath('/xizmatlar/veb-sayt'), description: dictionary.webDevelopment_desc ?? '' }]
      : []),
    ...(dictionary.targeting
      ? [{ title: dictionary.targeting, href: getLocalizedPath('/xizmatlar/targeting'), description: dictionary.targeting_desc ?? '' }]
      : []),
    ...(dictionary.patent
      ? [{ title: dictionary.patent, href: getLocalizedPath('/xizmatlar/patent'), description: dictionary.patent_desc ?? '' }]
      : []),
    ...(dictionary.patent_calculator
      ? [{ title: dictionary.patent_calculator, href: getLocalizedPath('/xizmatlar/patent-kalkulyatori'), description: dictionary.patent_calculator_desc ?? '' }]
      : []),
    {
      title: dictionary.brand_strategy,
      href: getLocalizedPath(lang === 'uz' || lang === 'ru' ? '/brand-strategy' : '/narxlar#service-brand-strategy'),
      description: dictionary.brand_strategy_desc,
    },
  ];

  return (
    <>
      {dictionary.urgencyBadge && (
        <div
          className="fixed top-0 left-0 right-0 z-50 h-10 w-full bg-[#0A0B0E] flex items-center justify-center overflow-hidden border-b border-white/10 group cursor-pointer"
          data-oisha-callback=""
          onClick={handleContactClick}
          style={{ top: visible ? (scrolled ? -40 : 0) : -40 }}
        >
          <div className="flex items-center justify-center gap-2 relative z-10 px-4">
            <span className="flex h-2 w-2 rounded-full bg-[#2554FF] animate-pulse shadow-[0_0_10px_rgba(37,84,255,0.9)]" />
            <p className="text-[10px] sm:text-[11px] font-black tracking-[0.2em] uppercase text-white/95 group-hover:text-white transition-colors duration-300">
              {dictionary.urgencyBadge}
            </p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </div>
      )}

      <header
        data-site-header=""
        data-home-header={isShowcase || undefined}
        className={cn(
          'fixed left-0 right-0 z-50 flex flex-col items-center transition-transform duration-300 ease-out',
          isPricing && 'border-b border-[#E5E7EB] bg-white'
        )}
        style={{
          top: visible || isPricing
            ? !scrolled
              ? dictionary.urgencyBadge
                ? 40
                : 0
              : 0
            : -120,
        }}
        suppressHydrationWarning
      >
        <div
          className={cn(
            'flex h-16 w-full items-center justify-between transition-[background-color,border-color,box-shadow,border-radius] duration-500',
            isShowcase ? 'mx-auto max-w-[1320px] px-5 md:px-8 md:h-20' : scrolled && !isPricing
              ? cn('mx-auto mt-3 max-w-[95%] rounded-full liquid-glass-header px-3 py-2 sm:px-5 lg:max-w-6xl lg:px-7', isDarkPage && 'dark-glass')
              : 'mx-auto max-w-[1240px] border-b border-transparent bg-transparent px-4 sm:px-6 lg:px-7'
          )}
          suppressHydrationWarning
        >
          <Link
            href={getLocalizedPath('/')}
            prefetch={false}
            className="flex min-h-11 min-w-0 shrink items-center max-[380px]:[&_img]:h-5 max-[340px]:[&_img]:h-[17px]"
            aria-label={dictionary.home}
          >
            <Logo isWhite={!useDarkHeaderText} />
          </Link>

          <noscript>
            <details className="relative text-sm font-semibold text-[#0A0B0E]">
              <summary className="cursor-pointer py-3">{dictionary.navigation}</summary>
              <nav aria-label={dictionary.navigation} className="absolute right-0 top-full grid max-h-[calc(100dvh-5rem)] w-[min(18rem,86vw)] overflow-y-auto border border-neutral-200 bg-white px-4 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center">
                <a href={pricesHref}>{dictionary.prices}</a>
                <a href={servicesHref}>{dictionary.allServices}</a>
                {navItems.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}
                <a href={contacts.phoneHref}>{dictionary.contact_by_phone}</a>
                <a href={contacts.telegramContactUrl}>{dictionary.contact_by_telegram}</a>
              </nav>
            </details>
          </noscript>

          <DesktopNav
            pricesHref={pricesHref}
            servicesHref={servicesHref}
            isShowcase={isShowcase}
            lang={lang}
            navItems={navItems}
            services={services}
            scrolled={scrolled}
            useDarkHeaderText={useDarkHeaderText}
            onContactClick={handleContactClick}
            dictionary={dictionary}
          />

          <MobileMenu
            lang={lang}
            homeHref={getLocalizedPath('/')}
            servicesHref={servicesHref}
            pricesHref={pricesHref}
            onPricesPage={isPricing}
            navItems={navItems}
            services={services}
            isOpen={isMobileMenuOpen}
            useDarkHeaderText={useDarkHeaderText}
            onOpenChange={setMobileMenuOpen}
            onContactClick={handleContactClick}
            onLinkClick={handleLinkClick}
            dictionary={dictionary}
          />
        </div>
      </header>
    </>
  );
};

export default Header;
