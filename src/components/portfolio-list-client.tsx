'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { caseBrandName, caseCategoryLabel } from '@/lib/case-naming';
import type { PortfolioCard } from '@/lib/portfolio-card';
import { WorkLogoMotion } from '@/components/atelier/work-logo';
import { usePortfolioNavigation } from './portfolio-navigation';
import styles from './portfolio-list-client.module.css';

type Filter = PortfolioCard['category'] | 'all';

interface Copy {
  title: string;
  filterLabel: string;
  filters: Record<Filter, string>;
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
}

interface Props {
  projects: PortfolioCard[];
  lang: Locale;
  dictionary: Copy;
}

const categories: Filter[] = ['logo-design', 'corporate-style', 'packaging', 'brandbook', 'naming', 'brand-strategy'];
const insertAfter = 10;
const minimumForCta = 6;

// A pair followed by a trio. Leave the CMS order intact and balance the final row.
function layout(index: number, items: PortfolioCard[]) {
  const count = items.length;
  // A final group of six makes two complete trios instead of leaving a single card.
  if (count % 5 === 1 && count > 1 && index >= count - 6) return 'third';
  const position = index % 5;
  const remaining = count - index + position;
  if (remaining === 3 || (remaining >= 5 && position > 1)) return 'third';
  if (remaining === 4 || remaining === 1) return 'half';
  const start = index - position;
  const wide = items[start].wide ? 0 : items[start + 1].wide ? 1 : Math.floor(index / 5) % 2;
  return position === wide ? 'wide' : 'narrow';
}

const sizes = {
  wide: '(min-width: 1320px) 748px, (min-width: 1024px) 58vw, (min-width: 640px) 48vw, 100vw',
  narrow: '(min-width: 1320px) 492px, (min-width: 1024px) 39vw, (min-width: 640px) 48vw, 100vw',
  half: '(min-width: 1320px) 616px, (min-width: 640px) 48vw, 100vw',
  third: '(min-width: 1320px) 404px, (min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw',
};

function Cover({ item, shape, order }: {
  item: PortfolioCard;
  shape: keyof typeof sizes;
  order: number;
}) {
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
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, { rootMargin: '320px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const cover = item.coverImage && (
    <Image
      src={item.coverImage}
      alt=""
      fill
      loading={order === 0 ? 'eager' : 'lazy'}
      fetchPriority={order === 0 ? 'high' : undefined}
      unoptimized={item.coverImage.startsWith('/') && item.coverImage.endsWith('.webp')}
      sizes={'(min-width: 460px) and (max-width: 879px) and (max-height: 459px) 32vw, ' + sizes[shape]}
      className={styles.art}
      style={item.position ? { objectPosition: item.position } : undefined}
    />
  );

  return (
    <span
      className={styles.frame}
      ref={frame}
      data-contain={item.contain || undefined}
      data-matte={item.matte || item.contain || undefined}
    >
      {!item.coverImage && <span aria-hidden="true">{item.title}</span>}
      {/* Keep both lead artworks available even before hydration. */}
      {order < 2 || near ? cover : <noscript>{cover}</noscript>}
      {near && <WorkLogoMotion slug={item.slug} settings={item.logoAnimation} />}
    </span>
  );
}

function Consultation({ copy, position }: { copy: Copy; position: 'grid' | 'end' }) {
  function open() {
    window.dispatchEvent(new CustomEvent('openContactModal', {
      detail: { section: `portfolio_list_${position}`, source: 'portfolio_list', intent: 'consultation' },
    }));
  }
  return (
    <aside className={styles.consultation} data-portfolio-cta={position}>
      <div>
        <h2>{copy.ctaTitle}</h2>
        <p>{copy.ctaText}</p>
      </div>
      <button type="button" className="jon-button" onClick={open}>
        {copy.ctaButton}
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </aside>
  );
}

// WebKit can reject frequent history writes. Keep the first choices shareable
// immediately, then coalesce a burst without delaying the gallery itself.
const instantChoices = 2;
const quietPeriodMs = 500;

function filterAddress(category: string) {
  const url = new URL(window.location.href);
  if (category === 'all') url.searchParams.delete('category');
  else url.searchParams.set('category', category);
  return url;
}

function writeFilterAddress(url: URL) {
  if (window.location.pathname !== url.pathname || window.location.href === url.href) return;
  try {
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  } catch (error) {
    // The list and its return link still work when browser history is unavailable.
    if (!(error instanceof DOMException && error.name === 'SecurityError')) throw error;
  }
}

function clearChanges(state: { count: number; timer: number }) {
  window.clearTimeout(state.timer);
  state.count = 0;
}

export default function PortfolioListClient({ projects, lang, dictionary: copy }: Props) {
  const navigation = usePortfolioNavigation();
  const changes = useRef({ count: 0, timer: 0 });
  const [selected, setSelected] = useState('all');
  const filters: Filter[] = ['all', ...categories.filter((key) => projects.some((p) => p.category === key))];
  const active = filters.find((key) => key === selected) ?? 'all';
  const visible = active === 'all' ? projects : projects.filter((p) => p.category === active);

  // The static response contains every case. Restore a shared filter or a browser Back
  // navigation without turning the route into a dynamic render.
  useEffect(() => {
    const state = changes.current;
    function restore() {
      clearChanges(state);
      setSelected(new URLSearchParams(window.location.search).get('category') || 'all');
    }
    restore();
    window.addEventListener('popstate', restore);
    window.addEventListener('pageshow', restore);
    return () => {
      clearChanges(state);
      window.removeEventListener('popstate', restore);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  function choose(category: string) {
    if (category === active) return;
    setSelected(category);
    // The landscape filter stays visible as people browse lower rows.
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' });

    const url = filterAddress(category);
    const state = changes.current;
    const deferred = ++state.count > instantChoices;
    if (!deferred) writeFilterAddress(url);
    window.clearTimeout(state.timer);
    state.timer = window.setTimeout(() => {
      state.count = 0;
      if (deferred) writeFilterAddress(url);
    }, quietPeriodMs);
  }

  function openProject(slug: string) {
    const url = filterAddress(active);
    if (changes.current.count > instantChoices) writeFilterAddress(url);
    clearChanges(changes.current);
    navigation?.remember({ slug, query: url.search + url.hash });
  }

  function grid(items: PortfolioCard[], offset = 0) {
    return (
      <div className={styles.grid}>
        {items.map((item, index) => {
          const name = caseBrandName(item.title);
          const category = caseCategoryLabel(item.category, lang);
          const shape = layout(index, items);
          return (
            <Link
              key={item.slug}
              className={styles.card}
              data-work-card={item.slug}
              data-shape={shape}
              href={getLocalizedPath(lang, `/portfolio/${encodeURIComponent(item.slug)}`)}
              prefetch={false}
              onNavigate={() => openProject(item.slug)}
            >
              <Cover item={item} order={offset + index} shape={shape} />
              <div className={styles.caption}>
                <div>
                  <h2>{name}</h2>
                  <p>{category}</p>
                </div>
                <ArrowUpRight size={22} strokeWidth={1.65} aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>
    );
  }

  const split = visible.length >= insertAfter + 2;
  return (
    <div className={styles.index}>
      <div className={styles.heading} id="portfolio">
        <h1>{copy.title} <sup aria-live="polite" aria-atomic="true">{visible.length}</sup></h1>
        {filters.length > 1 && (
          <div data-work-filter="" className={styles.controls}>
            <div className={styles.options} role="group" aria-label={copy.filterLabel}>
              {filters.map((key) => (
                <button key={key} type="button" aria-pressed={key === active} onClick={() => choose(key)}>
                  {key === active && <span className="jon-oval" aria-hidden="true" />}
                  {copy.filters[key]}
                </button>
              ))}
            </div>
            <label className={styles.picker}>
              <span aria-hidden="true">{copy.filters[active]}</span>
              <ChevronDown size={18} aria-hidden="true" />
              <select aria-label={copy.filterLabel} value={active} onChange={(e) => choose(e.target.value)}>
                {filters.map((key) => <option key={key} value={key}>{copy.filters[key]}</option>)}
              </select>
            </label>
          </div>
        )}
      </div>
      {grid(split ? visible.slice(0, insertAfter) : visible)}
      {split && (
        <>
          <Consultation position="grid" copy={copy} />
          {grid(visible.slice(insertAfter), insertAfter)}
        </>
      )}
      {visible.length >= minimumForCta && <Consultation position="end" copy={copy} />}
    </div>
  );
}
