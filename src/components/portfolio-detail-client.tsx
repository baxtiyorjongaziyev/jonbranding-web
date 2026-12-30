'use client';

import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { caseCategoryLabel } from '@/lib/case-naming';
import type { ServiceId } from '@/lib/sales-content';
import type { PortfolioProject } from '@/lib/portfolio-fallbacks';
import { useSalesFlow } from '@/components/website-text';
import { usePortfolioNavigation } from './portfolio-navigation';
import styles from './portfolio-detail-client.module.css';

interface CaseBlock {
  heading?: string;
  paragraph?: string;
  style?: string;
  children?: { text?: string }[];
}

type Project = Pick<PortfolioProject,
  'slug' | 'title' | 'client' | 'category' | 'description' | 'coverImage' | 'galleryImages' | 'results'
> & { body?: CaseBlock[] };

interface Copy {
  backBtn: string;
  priceLink: string;
  resultsTitle: string;
  galleryTitle: string;
  zoom: string;
  close: string;
  prevImage: string;
  nextImage: string;
}

interface Props {
  project: Project;
  lang: Locale;
  dictionary: Copy;
  children?: ReactNode;
}

// Keep the price destination independent of translated category names.
const priceSection: Record<Project['category'], ServiceId> = {
  'brand-strategy': 'brand-strategy',
  'logo-design': 'logo',
  'corporate-style': 'visual-identity',
  brandbook: 'brandbook',
  packaging: 'packaging',
  naming: 'naming',
};

function aspect(src: string) {
  const match = src.match(/-(\d+)x(\d+)\.[a-z]+(?:\?|$)/i);
  return match && Number(match[1]) && Number(match[2]) ? Number(match[1]) / Number(match[2]) : 16 / 9;
}

function localWebp(url: string) {
  return url.startsWith('/') && url.endsWith('.webp');
}

// Keep the published order and the original aspect ratios. A group of portraits
// can share a row without cutting off packaging or artwork.
function galleryRows(urls: string[], offset: number) {
  const pictures = urls.map((src, i) => ({ src, index: offset + i, ratio: aspect(src) }));
  const rows: typeof pictures[] = [];
  for (let i = 0; i < pictures.length;) {
    const group = pictures.slice(i, i + 3);
    const total = group.reduce((sum, picture) => sum + picture.ratio, 0);
    const take = group.length === 3 && total <= 3.6 ? 3 : 2;
    rows.push(group.slice(0, take));
    i += take;
  }
  return rows;
}

function CaseText({ blocks }: { blocks: CaseBlock[] }) {
  return blocks.map((block, i) => {
    if (!block) return null;
    const { heading, paragraph, style, children } = block;
    if (heading || paragraph) {
      return (
        <div key={i}>
          {heading && <h3>{heading}</h3>}
          {paragraph && <p>{paragraph}</p>}
        </div>
      );
    }
    const text = children?.map((child) => child.text).join('').trim();
    if (!text) return null;
    if (style === 'h2' || style === 'h3') return <h3 key={i}>{text}</h3>;
    if (style === 'blockquote') return <blockquote key={i}>{text}</blockquote>;
    return <p key={i}>{text}</p>;
  });
}

export default function PortfolioDetailClient({ project, lang, dictionary: t, children }: Props) {
  const flow = useSalesFlow(lang);
  const visit = usePortfolioNavigation()?.visit;
  const returnTo = getLocalizedPath(lang, '/portfolio') + (visit?.slug === project.slug ? visit.query : '');
  const viewer = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const name = project.title || project.client;
  const service = caseCategoryLabel(project.category, lang);
  const serviceId = priceSection[project.category];
  const cover = project.coverImage;
  const gallery = project.galleryImages?.filter(Boolean) ?? [];
  const images = cover ? [cover, ...gallery] : gallery;
  const rows = galleryRows(gallery, cover ? 1 : 0);
  const ratio = cover ? aspect(cover) : 0;
  const portrait = !!cover && ratio < 1.28;
  const title = (index: number) => name + ' · ' + (index + 1) + ' / ' + images.length;

  function open(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.current?.showModal) return;
    event.preventDefault();
    setActive(index);
    viewer.current.showModal();
  }

  function step(delta: number) {
    setActive((index) => index === null ? null : (index + delta + images.length) % images.length);
  }

  function consult() {
    window.dispatchEvent(new CustomEvent('openContactModal', {
      detail: {
        section: 'case_study_detail_cta',
        ctaText: flow.cta,
        source: 'portfolio_' + project.slug,
        service,
        intent: 'consultation',
      },
    }));
  }

  return (
    <article className="portfolio-detail jon">
      <div className="home-wrap">
        <div className={styles.casePage}>
          <div className={styles.overview}>
            <div className={styles.destinations}>
              <Link href={returnTo} className={styles.back}>
                <ArrowLeft size={18} aria-hidden="true" />
                {t.backBtn}
              </Link>
              {serviceId && (
                <Link href={getLocalizedPath(lang, '/narxlar') + '#service-' + serviceId}
                  className={styles.price} prefetch={false} data-case-price="">
                  {t.priceLink} <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
            <div className={styles.lead} data-portrait={portrait || undefined}>
              <div className={styles.heading}>
                <h1>{name}</h1>
                {service && <p>{service}</p>}
              </div>
              {cover && (
                <a
                  className={styles.cover}
                  data-case-cover=""
                  style={{ aspectRatio: ratio }}
                  href={cover}
                  aria-label={t.zoom + ' · ' + name}
                  aria-haspopup="dialog"
                  onClick={(event) => open(event, 0)}
                >
                  <Image
                    src={cover}
                    alt={name}
                    sizes={portrait
                      ? '(min-width: 1320px) 640px, (min-width: 880px) 51vw, 100vw'
                      : '(min-width: 1320px) 1256px, 100vw'}
                    fill
                    fetchPriority="high"
                    loading="eager"
                    unoptimized={localWebp(cover)}
                  />
                  <Maximize2 aria-hidden="true" size={20} />
                </a>
              )}
              <div className={styles.intro}>
                {project.description && <p>{project.description}</p>}
              </div>
            </div>
          </div>

          {!!project.results?.length && (
            <section className={styles.results}>
              <h2>{t.resultsTitle}</h2>
              <div>
                {project.results.map((result, i) => (
                  <div key={i}>
                    <strong>{result.value}</strong>
                    <p>{result.metric}</p>
                    {result.period && <p>{flow.period} {result.period}</p>}
                    {result.sourceUrl && (
                      <a href={result.sourceUrl} target="_blank" rel="noopener noreferrer">{flow.source}</a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {children}

          {Array.isArray(project.body) && project.body.length > 0 && (
            <section className={styles.story}>
              <h2>{flow.caseScope}</h2>
              <div><CaseText blocks={project.body} /></div>
            </section>
          )}

          {gallery.length > 0 && (
            <section className={styles.gallery} data-case-gallery="">
              <h2>{t.galleryTitle}</h2>
              {rows.map((row) => (
                <div className={styles.row} key={row[0].index}>
                  {row.map(({ src, index, ratio }) => (
                    <a
                      key={index}
                      href={src}
                      style={{ aspectRatio: ratio, flexGrow: ratio }}
                      aria-label={t.zoom + ' · ' + title(index)}
                      aria-haspopup="dialog"
                      onClick={(event) => open(event, index)}
                    >
                      <Image
                        src={src}
                        alt={title(index)}
                        fill
                        loading="lazy"
                        sizes={row.length === 1 ? '(min-width: 1320px) 1256px, 100vw'
                          : '(min-width: 1320px) 720px, (min-width: 640px) 56vw, 100vw'}
                        unoptimized={localWebp(src)}
                      />
                      <Maximize2 aria-hidden="true" size={20} />
                    </a>
                  ))}
                </div>
              ))}
            </section>
          )}

          <section className={styles.contact}>
            <div>
              <h2>{flow.portfolioCtaTitle}</h2>
              <p>{flow.consultationDesc}</p>
            </div>
            <button type="button" className="jon-button" onClick={consult} data-case-cta="">
              {flow.cta}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </section>
          <Link href={returnTo} className={styles.back} data-bottom-link="">
            <ArrowLeft size={18} aria-hidden="true" />
            {t.backBtn}
          </Link>

          <dialog
            ref={viewer}
            className={styles.viewer}
            data-case-viewer=""
            aria-label={name}
            onClose={() => setActive(null)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                step(event.key === 'ArrowRight' ? 1 : -1);
              }
            }}
          >
            <div className={styles.topline}>
              <span>{name}</span>
              <button type="button" aria-label={t.close} onClick={() => viewer.current?.close()}>
                <X aria-hidden="true" />
              </button>
            </div>
            <div
              className={styles.stage}
              onTouchStart={(event) => {
                const finger = event.touches[0];
                touch.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
              }}
              onTouchCancel={() => { touch.current = null; }}
              onTouchEnd={(event) => {
                const start = touch.current;
                touch.current = null;
                if (!start || event.changedTouches.length !== 1) return;
                const dx = event.changedTouches[0].clientX - start.x;
                const dy = event.changedTouches[0].clientY - start.y;
                if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.8)) step(dx < 0 ? 1 : -1);
              }}
            >
              {active !== null && (
                <Image
                  key={active}
                  src={images[active]}
                  unoptimized={localWebp(images[active])}
                  fill
                  sizes="100vw"
                  loading="eager"
                  alt={title(active)}
                  draggable={false}
                />
              )}
            </div>
            {images.length > 1 && (
              <div className={styles.pager}>
                <button type="button" aria-label={t.prevImage} onClick={() => step(-1)}>
                  <ChevronLeft aria-hidden="true" />
                </button>
                <span aria-live="polite" aria-atomic="true">
                  {active !== null && (active + 1) + ' / ' + images.length}
                </span>
                <button type="button" aria-label={t.nextImage} onClick={() => step(1)}>
                  <ChevronRight aria-hidden="true" />
                </button>
              </div>
            )}
          </dialog>
        </div>
      </div>
    </article>
  );
}
