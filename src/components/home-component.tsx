'use client';
import type { ComponentProps, FC } from 'react';
import type { Comparison } from '@/lib/comparison-fallbacks';
import type { Locale } from '@/lib/i18n/locale';
import dynamic from 'next/dynamic';
import { defaultHome, type HomeContent, type HomeSection } from '@/lib/home-content';
import type { Brand } from '@/lib/types';
import { Fragment, useMemo, useCallback, useEffect, useState } from 'react';
import { portfolioYear } from '@/lib/portfolio-presentation';
import { caseBrandName, caseCategoryLabel } from '@/lib/case-naming';
import { ATGallery, type ATGalleryProject } from '@/components/atelier/at-gallery';
import Founder from '@/components/sections/founder';
import { AgencyFilm } from '@/components/atelier/agency-film';

import { MotionConfig } from 'framer-motion';

// ── Above-the-fold: SSR, no lazy-load ────────────────────────────────────────
import AtHero, { type PortfolioImage } from '@/components/sections/at-hero';
import ClientLogos from '@/components/sections/client-logos';
import AtPatentCta from '@/components/sections/at-patent-cta';
import FreeOffer from '@/components/sections/free-offer';

function showcase(projects: ATGalleryProject[], lang: Locale, artwork: HomeContent['slides']): PortfolioImage[] {
  return projects.flatMap(item => {
    const slide = artwork.find(row => row.slug === item.slug);
    const src = slide?.image || item.coverImage;
    return src ? [{
      src,
      mobileSrc: slide?.mobileSrc,
      detail: slide?.detail,
      slug: item.slug,
      name: caseBrandName(item.title || item.client),
      category: caseCategoryLabel(item.category, lang),
      year: portfolioYear(item.publishedAt),
    }] : [];
  });
}

// ── Skeleton placeholder ──────────────────────────────────────────────────────
import SectionSkeleton from '@/components/ui/section-skeleton';

// ── Below-the-fold: lazy-loaded to reduce initial JS bundle ──────────────────
const BeforeAfter = dynamic(
  () => import('@/components/sections/before-after'),
  { loading: () => <SectionSkeleton minHeight="min-h-[500px]" /> }
);

const ATQuotes = dynamic(
  () => import('@/components/atelier/at-quotes').then((m) => m.ATQuotes),
  { loading: () => <SectionSkeleton minHeight="min-h-[400px]" /> }
);

const ProcessVideo = dynamic(
  () => import('@/components/sections/process-video'),
  { loading: () => <SectionSkeleton minHeight="min-h-[560px]" /> }
);

const AtProcess = dynamic(
  () => import('@/components/sections/at-process'),
  { loading: () => <SectionSkeleton minHeight="min-h-[600px]" /> }
);

const AtFaq = dynamic(
  () => import('@/components/sections/at-faq'),
  { loading: () => <SectionSkeleton minHeight="min-h-[400px]" /> }
);

const AtFinalCta = dynamic(
  () => import('@/components/sections/at-final-cta'),
  { loading: () => <SectionSkeleton minHeight="min-h-[200px]" /> }
);

// Only load the floating CTA at the same md breakpoint as its CSS.
const AtStickyCta = dynamic(() => import('@/components/sections/at-sticky-cta'), { ssr: false });

export function DesktopStickyCta(props: ComponentProps<typeof AtStickyCta>) {
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const sync = () => setDesktop(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return desktop ? <AtStickyCta {...props} /> : null;
}

// ─────────────────────────────────────────────────────────────────────────────

// The browser can resolve a fragment while its streamed section is still
// hidden. Align it after the section mounts and the mobile gallery settles.
function followInitialSection() {
  const hash = window.location.hash;
  const home = document.querySelector('.jon-home');
  if (!hash || !home || typeof ResizeObserver === 'undefined') return;
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === 'back_forward') return;

  const controller = new AbortController();
  let frame = 0;
  function align() {
    frame = 0;
    const target = document.getElementById(hash.slice(1));
    if (!target || !home?.contains(target) || location.hash !== hash) return;
    const rect = target.getBoundingClientRect();
    if (rect.width && (rect.top < 60 || rect.top > window.innerHeight / 3)) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  const schedule = () => { frame ||= requestAnimationFrame(align); };
  const dimensions = new ResizeObserver(schedule);
  const sections = new MutationObserver(schedule);
  function stop() {
    controller.abort();
    dimensions.disconnect();
    sections.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(timeout);
  }
  const timeout = window.setTimeout(stop, 5000);
  dimensions.observe(home);
  sections.observe(home, { childList: true, subtree: true });
  for (const event of ['pointerdown', 'touchstart', 'keydown', 'wheel', 'hashchange', 'pagehide']) {
    window.addEventListener(event, stop, { passive: true, signal: controller.signal });
  }
  schedule();
  return stop;
}

const HomeComponent: FC<{
  lang: Locale;
  dictionary: {
    trustedBy: { eyebrow: string; pause: string; resume: string };
    [section: string]: any;
  };
  comparisons?: Comparison[];
  testimonials?: any[];
  portfolioProjects?: ATGalleryProject[];
  heroProjects?: ATGalleryProject[];
  home?: Omit<HomeContent, 'gallery'>;
  brands?: Brand[];
  servicesAndPrices: React.ReactNode;
  solutions?: React.ReactNode;
}> = ({
  lang, dictionary, comparisons = [], testimonials = [], portfolioProjects = [], heroProjects = [],
  home = defaultHome, brands, servicesAndPrices, solutions,
}) => {
  useEffect(followInitialSection, []);

  // Bosh sahifadagi barcha tugmalar bitta taklifga olib boradi — "20 daqiqalik bepul
  // maslahat" (konversiya auditi, K-3). Avval "Maslahatga yozilish" tugmasi
  // "Ariza qoldirish" (loyiha) formasini ochardi.
  const open = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent('openContactModal', { detail: { section: 'homepage', source: 'homepage', intent: 'consultation' } })
    );
  }, []);
  const openCallback = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent('openContactModal', { detail: { section: 'homepage_hero', source: 'homepage', intent: 'consultation', via: 'oisha' } })
    );
  }, []);
  const openConsultation = useCallback(() => {
    window.dispatchEvent(new CustomEvent('openContactModal', { detail: { section: 'homepage_consultation', source: 'homepage_consultation', intent: 'consultation' } }));
  }, []);

  const heroImages = useMemo(() =>
    showcase(heroProjects.length ? heroProjects : portfolioProjects, lang, home.slides),
  [heroProjects, portfolioProjects, lang, home.slides]);
  const film = {
    dictionary: dictionary.processVideo, close: dictionary.atelier.video_close, lang,
    wideFilm: home.agencyWide, phoneFilm: home.agencyPhone,
  };
  const sections: Record<HomeSection, React.ReactNode> = {
    gallery: <ATGallery dictionary={dictionary.atelier} onOpen={open} lang={lang} projects={portfolioProjects} />,
    brands: <ClientLogos items={brands} priority={home.featuredBrands} title={dictionary.atelier.clients_title}
      pauseLabel={dictionary.trustedBy.pause} resumeLabel={dictionary.trustedBy.resume} facts={dictionary.atelier} />,
    services: servicesAndPrices,
    options: (
      <div className="home-options home-wrap">
        <FreeOffer kind="diagnostics" placement="bosh_sahifa" lang={lang} />
        {solutions}
        <AtPatentCta lang={lang} dictionary={dictionary.patentCta} />
      </div>
    ),
    comparisons: <BeforeAfter lang={lang} dictionary={dictionary.beforeAfter || dictionary} comparisons={comparisons} />,
    reviews: testimonials.length > 0 && <ATQuotes dictionary={dictionary.atelier} testimonials={testimonials} lang={lang} />,
    process: (
      <div className="home-process home-wrap">
        <ProcessVideo {...film} />
        <AtProcess lang={lang} />
      </div>
    ),
    founder: <Founder dictionary={dictionary.founder} intro={dictionary.atelier.founder_intro}
      film={home.founder} linkedin={home.linkedin} close={dictionary.atelier.video_close} />,
    faq: <AtFaq lang={lang} />,
    inquiry: <AtFinalCta onOpen={openConsultation} lang={lang} compact inquiry={dictionary.homeInquiry} />,
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="jon-home min-h-screen"
        style={{
          background: 'var(--at-bg)',
          color: 'var(--at-ink)',
          // Hanken'da kirill/xitoy harflari yo'q: generik zaxirasiz ular serif'ga tushardi.
          fontFamily: 'var(--font-hanken), "Hanken Grotesk", Aptos, "Segoe UI", sans-serif',
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        {/* ── Above-the-fold (SSR) ─── */}
        <AtHero
          onOpen={openCallback}
          lang={lang}
          portfolioImages={heroImages}
          hasGallery={home.sections.includes('gallery') && portfolioProjects.length > 0}
          dictionary={dictionary.atelier}
          film={<AgencyFilm {...film} compact />}
        />
        {home.sections.map(key => <Fragment key={key}>{sections[key]}</Fragment>)}

        {/* ── Utility / overlays ──── */}
        <DesktopStickyCta onOpen={openConsultation} lang={lang} />
      </div>
    </MotionConfig>
  );
};

export default HomeComponent;
