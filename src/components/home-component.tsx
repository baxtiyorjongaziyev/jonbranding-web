'use client';
import type { ComponentProps, FC } from 'react';
import type { Locale } from '@/lib/i18n/locale';
import dynamic from 'next/dynamic';
import { useMemo, useCallback, useEffect, useState } from 'react';
import { portfolioYear } from '@/lib/portfolio-presentation';
import type { ATGalleryProject } from '@/components/atelier/at-gallery';

import { MotionConfig } from 'framer-motion';

// ── Above-the-fold: SSR, no lazy-load ────────────────────────────────────────
import AtHero from '@/components/sections/at-hero';
import ClientLogos from '@/components/sections/client-logos';
import AtManifesto from '@/components/sections/at-manifesto';
import AtPatentCta from '@/components/sections/at-patent-cta';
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

const HomeComponent: FC<{
  lang: Locale;
  dictionary: {
    trustedBy: { eyebrow: string; pause: string; resume: string };
    [section: string]: any;
  };
  comparisons?: any[];
  testimonials?: any[];
  portfolioProjects?: ATGalleryProject[];
  servicesAndPrices: React.ReactNode;
  solutions?: React.ReactNode;
}> = ({ lang, dictionary, comparisons = [], testimonials = [], portfolioProjects = [], servicesAndPrices, solutions }) => {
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

  const heroImages = useMemo(
    () =>
      portfolioProjects
        .filter((p) => p.coverImage)
        .map((p) => ({
          src: p.coverImage,
          slug: p.slug,
          name: p.title?.split(':')[0] || p.client,
          year: portfolioYear(p.publishedAt),
        })),
    [portfolioProjects]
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
      {servicesAndPrices}
      {/* Narxni ko'rib, qaysi biri kerakligini bilmagan odam uchun: maslahatga tayyor bo'lmasa, o'zi tekshirib ko'radi. */}
      <div className="bg-white px-5 py-14 sm:px-8 md:py-20">
        <FreeOffer kind="diagnostics" placement="bosh_sahifa" lang={lang} />
      </div>
      {solutions}
      <AtPatentCta lang={lang} dictionary={dictionary.patentCta} />

      {/* ── Below-the-fold (lazy) ── */}
      <div className="atelier-theme atelier-home" style={{ background: 'var(--at-bg)', color: 'var(--at-ink)' }}>
        <ATGallery dictionary={dictionary.atelier || dictionary} onOpen={open} lang={lang} projects={portfolioProjects} />
        <BeforeAfter lang={lang} dictionary={dictionary.beforeAfter || dictionary} comparisons={comparisons} />
        <ATQuotes dictionary={dictionary.atelier || dictionary} testimonials={testimonials} lang={lang} />
      </div>

      <ProcessVideo dictionary={dictionary.processVideo} />
      <AtProcess lang={lang} onOpen={open} />
      <Founder lang={lang} dictionary={dictionary.founder} onOpen={open} />
      <AtFaq lang={lang} onOpen={open} />
      <AtFinalCta onOpen={openConsultation} lang={lang} />

      {/* ── Utility / overlays ──── */}
      <DesktopStickyCta onOpen={openConsultation} lang={lang} />

      </div>
    </MotionConfig>
  );
};

export default HomeComponent;
