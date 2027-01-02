'use client';

import { type FC, type ReactNode, useEffect, useRef, useState } from 'react';
import Image, { getImageProps } from 'next/image';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { useSalesFlow } from '@/components/website-text';
import heroImageLoader from '@/lib/hero-image-loader';
import { cn } from '@/lib/utils';

export interface PortfolioImage {
  src: string;
  mobileSrc?: string;
  detail?: string;
  slug?: string;
  name: string;
  category?: string;
  year: string;
}

interface Props {
  onOpen: () => void;
  lang?: Locale;
  portfolioImages?: PortfolioImage[];
  film?: ReactNode;
  hasGallery?: boolean;
  dictionary: typeof import('@/locales/uz.json')['atelier'];
}

const slideImage = {
  loader: heroImageLoader,
  fill: true,
  quality: 75,
  sizes: '(max-width: 639px) 61vw, (max-width: 1319px) 64vw, 830px',
} as const;
const singleSizes = '(max-width: 1319px) 96vw, 1256px';
const detailSizes = '(max-width: 639px) 36vw, (max-width: 1319px) 32vw, 410px';
const narrow = '(max-width: 639px)';
const dwellMs = 7500;
const warmAfterMs = 2000;

const AtHero: FC<Props> = ({ onOpen, lang = 'uz', portfolioImages = [], hasGallery = true, film, dictionary: t }) => {
  const flow = useSalesFlow(lang);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const project = useRef<HTMLAnchorElement>(null);
  const [settledSrc, setSettledSrc] = useState<string>();
  const reducedMotion = usePrefersReducedMotion();
  const count = portfolioImages.length;
  const current = count ? index % count : 0;
  const activeItem = portfolioImages[current];
  const mobileImage = activeItem?.mobileSrc
    ? getImageProps({ ...slideImage, src: activeItem.mobileSrc, alt: '' }).props
    : undefined;
  // React can preload the primary responsive image when there is no
  // art-directed mobile source. A picture is required only for that case.
  const Frame = mobileImage ? 'picture' : 'span';
  const next = count > 1 ? portfolioImages[(current + 1) % count] : undefined;
  const isPaused = hovered || paused;
  const workHref = count && hasGallery ? '#ishlar' : getLocalizedPath(lang, '/portfolio');
  const activeCaseHref = activeItem?.slug
    ? getLocalizedPath(lang, `/portfolio/${encodeURIComponent(activeItem.slug)}`)
    : workHref;

  // Give each slide its full dwell time, even on a slow first visit.
  useEffect(() => {
    if (!next || isPaused || reducedMotion || settledSrc !== activeItem?.src) return;

    const link = project.current;
    if (!link) return;
    let timer: number | undefined;
    let preload: number | undefined;
    let inView = typeof IntersectionObserver === 'undefined';
    const schedule = () => {
      window.clearTimeout(timer);
      window.clearTimeout(preload);
      if (!inView || document.hidden || document.readyState !== 'complete' || document.querySelector('dialog[open]')) return;

      // Use the same responsive candidate as <Image>, never the full-size original.
      const warm = (src: string, sizes: string) => {
        const { props } = getImageProps({ ...slideImage, sizes, src, alt: '' });
        const img = new window.Image();
        img.fetchPriority = 'low';
        if (props.sizes) img.sizes = props.sizes;
        if (props.srcSet) img.srcset = props.srcSet;
        img.src = props.src;
      };
      // Leave bandwidth for the current slide and initial interactions.
      preload = window.setTimeout(() => {
        const src = next.mobileSrc && window.matchMedia(narrow).matches ? next.mobileSrc : next.src;
        warm(src, next.detail ? slideImage.sizes : singleSizes);
        if (next.detail) warm(next.detail, detailSizes);
      }, warmAfterMs);
      timer = window.setTimeout(() => setIndex((prev) => (prev + 1) % count), dwellMs);
    };

    // Don't download or rotate through more projects while the project is below
    // the fold or scrolled away. Give it a full interval when it returns.
    const observer = inView ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      schedule();
    }, { threshold: 0.5 });
    observer?.observe(link);
    schedule();
    window.addEventListener('load', schedule);
    document.addEventListener('visibilitychange', schedule);
    document.addEventListener('toggle', schedule, true);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(preload);
      observer?.disconnect();
      window.removeEventListener('load', schedule);
      document.removeEventListener('visibilitychange', schedule);
      document.removeEventListener('toggle', schedule, true);
    };
  }, [activeItem?.src, next, count, isPaused, reducedMotion, settledSrc]);

  const advance = (step: number) => {
    setPaused(true);
    setIndex((value) => (value + step + count) % count);
  };

  return (
    <section className="home-hero home-wrap">
      <div className="home-intro">
        <h1>
          <span className="block">{t.hero_title}</span>{lang === 'zh' ? '' : ' '}
          <em>{t.hero_title_accent}</em>{lang === 'zh' ? '' : ' '}{t.hero_title_end}
        </h1>
        <div className="home-intro-copy">
          <p>{t.hero_description}</p>
          <div className="home-intro-actions">
            <button
              type="button"
              data-testid="hero-audit-trigger"
              aria-describedby="consultation-terms"
              data-oisha-callback=""
              onClick={onOpen}
              className="home-contact"
            >
              {t.hero_primary_cta}
              <ArrowUpRight aria-hidden="true" size={18} />
            </button>
            {count && film ? film : (
              <a className="home-work-link" href={workHref}>
                {t.hero_secondary_cta}
                <ArrowDown aria-hidden="true" size={17} />
              </a>
            )}
          </div>
          <p id="consultation-terms">{flow.freeOffers.consultationNote}</p>
        </div>
      </div>

      {activeItem && (
        <div
          className="home-showcase"
          onFocus={(event) => {
            if (event.target.matches(':focus-visible')) setPaused(true);
          }}
        >
          <a
            ref={project}
            href={activeCaseHref}
            className="home-hero-project"
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
            onPointerLeave={() => setHovered(false)}
          >
            <span className={cn('home-frames', activeItem.detail && 'home-pair')}
              data-project={activeItem.slug}>
              <Frame>
                {mobileImage && <source media={narrow} sizes={mobileImage.sizes} srcSet={mobileImage.srcSet} />}
                <Image
                  key={activeItem.src}
                  src={activeItem.src}
                  alt=""
                  {...slideImage}
                  sizes={activeItem.detail ? slideImage.sizes : singleSizes}
                  loading="eager"
                  fetchPriority={current === 0 ? 'high' : 'auto'}
                  onLoad={() => setSettledSrc(activeItem.src)}
                  onError={() => setSettledSrc(activeItem.src)}
                  className="object-cover"
                />
              </Frame>
              {activeItem.detail && (
                <span>
                  <Image
                    key={activeItem.detail}
                    src={activeItem.detail}
                    alt=""
                    {...slideImage}
                    sizes={detailSizes}
                    loading="eager"
                    className="object-cover"
                  />
                </span>
              )}
            </span>
            <span className="home-caption" aria-live={paused ? 'polite' : 'off'}>
              <span>{activeItem.name}</span>
              <ArrowUpRight aria-hidden="true" size={18} />{' '}
              <span className="home-medium">{[activeItem.category, activeItem.year].filter(Boolean).join(' · ')}</span>
            </span>
          </a>
          {count > 1 && (
            <div className="home-controls" role="group" aria-label={t.gallery_label}>
              <span className="tabular-nums">{String(current + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
              <button type="button" aria-label={t.hero_previous} onClick={() => advance(-1)}>
                <ArrowLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="home-slide-toggle"
                aria-label={paused ? t.hero_play : t.hero_pause}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
              </button>
              <button type="button" aria-label={t.hero_next} onClick={() => advance(1)}>
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default AtHero;
