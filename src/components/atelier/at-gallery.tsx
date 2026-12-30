'use client';

import { type FC, useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, Plus, Minus } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import heroImageLoader from '@/lib/hero-image-loader';
import { WorkLogoMotion } from './work-logo';
import { cn } from '@/lib/utils';
import { CASE_CATEGORY_LABELS, caseBrandName, caseCategoryLabel } from '@/lib/case-naming';

export interface ATGalleryProject {
  _id: string;
  slug: string;
  title: string;
  client: string;
  category?: string;
  city?: string;
  industry?: string;
  coverImage: string;
  logoAnimation?: import('@/lib/work-logos').LogoAnimation;
  results?: { metric: string; value: string }[];
  featured?: boolean;
  order?: number;
  publishedAt?: string;
}

export interface ATGalleryProps {
  dictionary: typeof import('@/locales/uz.json')['atelier'];
  onOpen: () => void;
  comparisons?: any[];
  lang: Locale;
  projects?: ATGalleryProject[];
}

const INITIAL_PROJECTS = 4;

// Native lazy loading can request several screens of covers at once. Keep
// links and their geometry in the HTML, but load the artwork one row ahead.
function WorkImage({ item, name, wide }: { item: ATGalleryProject; name: string; wide: boolean }) {
  const frame = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    if (!window.IntersectionObserver) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: '320px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const cover = (
    <Image
      src={item.coverImage}
      alt={name}
      loader={heroImageLoader}
      unoptimized={item.coverImage.startsWith('/') && item.coverImage.endsWith('.webp')}
      fill
      quality={75}
      loading="lazy"
      className="object-cover"
      sizes={wide ? '(max-width: 767px) 100vw, (max-width: 1320px) 56vw, 725px' : '(max-width: 767px) 100vw, (max-width: 1320px) 41vw, 520px'}
    />
  );
  return (
    <span className="work-image" ref={frame}>
      {near ? cover : <noscript>{cover}</noscript>}
      {near && <WorkLogoMotion slug={item.slug} settings={item.logoAnimation} />}
    </span>
  );
}

export const ATGallery: FC<ATGalleryProps> = ({ dictionary: t, onOpen, lang, projects = [] }) => {
  const captionId = useId();
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(false);
  const items = projects.filter((p) => p.coverImage);
  if (!items.length) return null;

  const categories = Object.keys(CASE_CATEGORY_LABELS.uz)
    .filter((key) => items.some((item) => item.category === key));
  const filtered = filter === 'all' ? items : items.filter((p) => p.category === filter);
  const canExpand = filtered.length > INITIAL_PROJECTS;
  const displayed = expanded ? filtered : filtered.slice(0, INITIAL_PROJECTS);

  return (
    <section className="home-work home-wrap" id="ishlar" aria-labelledby="work-heading">
      <div className="work-heading">
        <h2 id="work-heading">{t.gallery_title}</h2>
        <Link href={getLocalizedPath(lang, '/portfolio')} prefetch={false} className="home-work-link">
          {t.gallery_view_all}<ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
      {categories.length > 0 && (
        <div className="work-filters" role="group" aria-label={t.gallery_label}>
          {['all', ...categories].map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => { setFilter(key); setExpanded(false); }}
            >
              {t.gallery_filters[key as keyof typeof t.gallery_filters]}
            </button>
          ))}
        </div>
      )}
      <div className="work-grid" id="work-list">
        {displayed.map((item, index) => {
          const wide = displayed.length === 1 || index % 4 === 1 || index % 4 === 2;
          const name = caseBrandName(item.title || item.client);
          const category = caseCategoryLabel(item.category, lang);
          return (
            <Link
              key={item.slug}
              data-project={item.slug}
              href={getLocalizedPath(lang, `/portfolio/${encodeURIComponent(item.slug)}`)}
              aria-labelledby={captionId + item.slug}
              prefetch={false}
              className={cn('gal-tile', wide && 'work-wide', displayed.length === 1 && 'work-only')}
            >
              <WorkImage item={item} name={name} wide={wide} />
              <span id={captionId + item.slug} className="work-caption">
                <span>{name}</span>{' '}
                <span className="work-service">{category}</span>
                <ArrowUpRight aria-hidden="true" size={20} />
              </span>
            </Link>
          );
        })}
      </div>
      {canExpand && (
        <button
          className="work-more home-work-link"
          type="button"
          aria-expanded={expanded}
          aria-controls="work-list"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? t.show_less : `${t.show_more} (${filtered.length - INITIAL_PROJECTS})`}
          {expanded ? <Minus aria-hidden="true" size={18} /> : <Plus aria-hidden="true" size={18} />}
        </button>
      )}
      {filtered.length === 0 && <p role="status">{t.gallery_empty}</p>}
      {filter !== 'all' && filtered.length > 0 && (
        <button type="button" onClick={onOpen} className="work-more home-work-link">
          {t.gallery_cta} <ArrowRight aria-hidden="true" size={18} />
        </button>
      )}
    </section>
  );
};
