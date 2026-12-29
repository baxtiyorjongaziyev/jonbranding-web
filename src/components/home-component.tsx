'use client';
import type { ComponentProps, FC } from 'react';
import type { Locale } from '@/lib/i18n/locale';
import dynamic from 'next/dynamic';
import { useMemo, useCallback, useEffect, useState } from 'react';
import { portfolioYear } from '@/lib/portfolio-presentation';
import { caseBrandName, caseCategoryLabel } from '@/lib/case-naming';
import { ATGallery, type ATGalleryProject } from '@/components/atelier/at-gallery';
import { AgencyFilm } from '@/components/atelier/agency-film';

import { MotionConfig } from 'framer-motion';

// ── Above-the-fold: SSR, no lazy-load ────────────────────────────────────────
import AtHero, { type PortfolioImage } from '@/components/sections/at-hero';
import ClientLogos from '@/components/sections/client-logos';
import AtPatentCta from '@/components/sections/at-patent-cta';
import FreeOffer from '@/components/sections/free-offer';

// Published project images. Keep both applications of a visual identity together.
const cdn = 'https://cdn.sanity.io/images/h6ymmj0v/production/';
const pairs = [
  {
    slug: 'shirona',
    src: cdn + '72d13e2a8305b9079563bd8bab26888a0aeb2b73-2560x1439.jpg',
    detail: cdn + '8f7cb54bede0b971cf5e713c4ba741c3a6f06699-1188x1440.jpg',
  },
  {
    slug: 'rashmilk',
    src: cdn + 'f11cf7d2f47d2632cec24555a9d72d35b71fb996-2560x1462.jpg',
    detail: cdn + '68728a1c6527385f7d453224ce3ad410a56ca954-1995x2560.jpg',
  },
  {
    slug: 'savod',
    src: '/images/cms/portfolio/savod/savod-sign.webp',
    mobileSrc: '/images/cms/portfolio/savod/savod-card.webp',
    detail: '/images/cms/portfolio/savod/savod-detail.webp',
  },
];

function showcase(projects: ATGalleryProject[], lang: Locale): PortfolioImage[] {
  type Slide = ATGalleryProject & Pick<PortfolioImage, 'detail' | 'mobileSrc'>;
  const slides: Slide[] = pairs.flatMap(({ slug, src, mobileSrc, detail }) => {
    const item = projects.find((p) => p.slug === slug || p.slug.startsWith(`${slug}-`));
    return item ? [{ ...item, coverImage: src, mobileSrc, detail }] : [];
  });
  const selection: Slide[] = slides.length ? slides : projects;
  return selection.filter((p) => p.coverImage).map((p) => ({
    src: p.coverImage,
    mobileSrc: p.mobileSrc,
    detail: p.detail,
    slug: p.slug,
    name: caseBrandName(p.title || p.client),
    category: caseCategoryLabel(p.category, lang),
    year: portfolioYear(p.publishedAt),
  }));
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

  const heroImages = useMemo(() => showcase(portfolioProjects, lang), [portfolioProjects, lang]);
  const film = { dictionary: dictionary.processVideo, close: dictionary.atelier.video_close, lang };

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
          dictionary={dictionary.atelier}
          film={<AgencyFilm {...film} compact />}
        />
        <ATGallery dictionary={dictionary.atelier} onOpen={open} lang={lang} projects={portfolioProjects} />
        <ClientLogos title={dictionary.atelier.clients_title} pauseLabel={dictionary.trustedBy.pause} resumeLabel={dictionary.trustedBy.resume} facts={dictionary.atelier} />
        {servicesAndPrices}
        {/* Narxni ko'rib, qaysi biri kerakligini bilmagan odam uchun: maslahatga tayyor bo'lmasa, o'zi tekshirib ko'radi. */}
        <div className="home-options home-wrap">
          <FreeOffer kind="diagnostics" placement="bosh_sahifa" lang={lang} />
          {solutions}
          <AtPatentCta lang={lang} dictionary={dictionary.patentCta} />
        </div>

        {/* ── Below-the-fold (lazy) ── */}
        <div className="atelier-theme atelier-home" style={{ background: 'var(--at-bg)', color: 'var(--at-ink)' }}>
          <BeforeAfter lang={lang} dictionary={dictionary.beforeAfter || dictionary} comparisons={comparisons} />
        </div>
        <ATQuotes dictionary={dictionary.atelier} testimonials={testimonials} lang={lang} />

        <div className="home-process home-wrap">
          <ProcessVideo {...film} />
          <AtProcess lang={lang} />
        </div>
        <Founder dictionary={dictionary.founder} intro={dictionary.atelier.founder_intro} close={dictionary.atelier.video_close} />
        <AtFaq lang={lang} />
        <AtFinalCta onOpen={openConsultation} lang={lang} compact inquiry={dictionary.homeInquiry} />

        {/* ── Utility / overlays ──── */}
        <DesktopStickyCta onOpen={openConsultation} lang={lang} />
      </div>
    </MotionConfig>
  );
};

export default HomeComponent;
