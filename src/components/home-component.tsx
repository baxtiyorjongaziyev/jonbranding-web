'use client';
import type { FC } from 'react';
import type { Locale } from '@/lib/i18n/locale';
import dynamic from 'next/dynamic';
import { useMemo, useCallback } from 'react';
import { selectHomePortfolioProjects, portfolioYear } from '@/lib/portfolio-presentation';

import { MotionConfig } from 'framer-motion';

// ── Above-the-fold: SSR, no lazy-load ────────────────────────────────────────
import AtHero from '@/components/sections/at-hero';
import ClientLogos from '@/components/sections/client-logos';
import AtManifesto from '@/components/sections/at-manifesto';
import AtServices from '@/components/sections/at-services';
import AtPatentCta from '@/components/sections/at-patent-cta';
import AtPriceStrip from '@/components/sections/at-price-strip';
import FreeOffer from '@/components/sections/free-offer';

// ── Skeleton placeholder ──────────────────────────────────────────────────────
import SectionSkeleton from '@/components/ui/section-skeleton';

// ── Below-the-fold: lazy-loaded to reduce initial JS bundle ──────────────────
const ATGallery = dynamic(
  () => import('@/components/atelier/at-gallery').then((m) => m.ATGallery),
  { loading: () => <SectionSkeleton minHeight="min-h-[500px]" /> }
);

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

const Founder = dynamic(
  () => import('@/components/sections/founder'),
  { loading: () => <SectionSkeleton minHeight="min-h-[400px]" /> }
);

const AtFaq = dynamic(
  () => import('@/components/sections/at-faq'),
  { loading: () => <SectionSkeleton minHeight="min-h-[400px]" /> }
);

const AtFinalCta = dynamic(
  () => import('@/components/sections/at-final-cta'),
  { loading: () => <SectionSkeleton minHeight="min-h-[200px]" /> }
);

// ── Non-visual / utility: lazy but still ssr:false ───────────────────────────
const AtStickyCta = dynamic(() => import('@/components/sections/at-sticky-cta'), { ssr: false });


// ─────────────────────────────────────────────────────────────────────────────

const HomeComponent: FC<{
  lang: Locale;
  dictionary: {
    trustedBy: { eyebrow: string; pause: string; resume: string };
    [section: string]: any;
  };
  comparisons?: any[];
  testimonials?: any[];
  portfolioProjects?: any[];
  solutions?: React.ReactNode;
}> = ({ lang, dictionary, comparisons = [], testimonials = [], portfolioProjects = [], solutions }) => {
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

  const homeProjects = useMemo(() => selectHomePortfolioProjects(portfolioProjects), [portfolioProjects]);
  const publishedSlugs = useMemo(
    () => new Set<string>(portfolioProjects.map((project) => project.slug)),
    [portfolioProjects]
  );
  const heroImages = useMemo(
    () =>
      homeProjects
        .filter((p: any) => p.coverImage)
        .map((p: any) => ({
          src: p.coverImage,
          slug: p.slug,
          name: p.title?.split(':')[0] || p.client,
          year: portfolioYear(p.publishedAt),
        })),
    [homeProjects]
  );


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
      <AtHero onOpen={openCallback} lang={lang} portfolioImages={heroImages} dictionary={dictionary.atelier} />
      <ClientLogos title={dictionary.trustedBy.eyebrow} pauseLabel={dictionary.trustedBy.pause} resumeLabel={dictionary.trustedBy.resume} />
      <AtManifesto lang={lang} />
      <AtServices onOpen={open} lang={lang} dictionary={dictionary.atelier} />
      <AtPriceStrip lang={lang} dictionary={dictionary.priceStrip} />
      {/* Narxni ko'rib, qaysi biri kerakligini bilmagan odam uchun: maslahatga tayyor bo'lmasa, o'zi tekshirib ko'radi. */}
      <div className="bg-white px-5 py-14 sm:px-8 md:py-20">
        <FreeOffer kind="diagnostics" placement="bosh_sahifa" lang={lang} />
      </div>
      {solutions}
      <AtPatentCta lang={lang} dictionary={dictionary.patentCta} />

      {/* ── Below-the-fold (lazy) ── */}
      <div className="atelier-theme atelier-home" style={{ background: 'var(--at-bg)', color: 'var(--at-ink)' }}>
        <ATGallery dictionary={dictionary.atelier || dictionary} onOpen={open} lang={lang} projects={homeProjects} />
        <BeforeAfter
          lang={lang}
          dictionary={dictionary.beforeAfter || dictionary}
          comparisons={comparisons}
          publishedSlugs={publishedSlugs}
        />
        <ATQuotes dictionary={dictionary.atelier || dictionary} testimonials={testimonials} lang={lang} />
      </div>

      <ProcessVideo dictionary={dictionary.processVideo} />
      <AtProcess lang={lang} onOpen={open} />
      <Founder lang={lang} dictionary={dictionary.founder} onOpen={open} />
      <AtFaq lang={lang} onOpen={open} />
      <AtFinalCta onOpen={openConsultation} lang={lang} />

      {/* ── Utility / overlays ──── */}
      <AtStickyCta onOpen={openConsultation} lang={lang} />

      </div>
    </MotionConfig>
  );
};

export default HomeComponent;
