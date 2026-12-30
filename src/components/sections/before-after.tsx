'use client';

import { useRef, useState, type FC, type KeyboardEvent } from 'react';
import Image from 'next/image';
import { useClientReady } from '@/hooks/use-client-ready';
import Link from 'next/link';
import { animate } from 'framer-motion/dom/mini';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Maximize2, X } from 'lucide-react';
import { getLocalizedPath, locales, type Locale } from '@/lib/i18n/locale';
import backgrounds from '@/data/comparison-backgrounds.json';
import type { BeforeAfterDictionary } from '@/lib/types/dictionary';
import type { Comparison } from '@/lib/comparison-fallbacks';

interface BeforeAfterProps {
  lang: string;
  dictionary: BeforeAfterDictionary;
  comparisons?: Comparison[];
  inProject?: boolean;
}

const colors: Record<string, string[]> = backgrounds;

// Keep the agency's published artwork intact. The original sign includes a
// supplier's estimate outside the sign itself. The product sheet holds both
// 500 g packs. Only the matching area of each sheet belongs in the viewer.
function region(id: string, side: number) {
  if (id === 'jafiko' && side === 0) return [24, 143, 688, 109, 800, 354];
  if (id === 'boyarin-pack') return side === 0
    ? [3, 221, 378, 192, 800, 450] : [384, 229, 416, 220, 800, 450];
}

// Only the newly selected pair needs a fade. Keep initial SSR fully opaque.
function revealPair(pair: HTMLDivElement | null) {
  if (!pair?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const effect = animate(pair, { opacity: [0.76, 1] }, { duration: 0.24 });
  return () => effect.cancel();
}

const BeforeAfter: FC<BeforeAfterProps> = ({ lang, dictionary: t, comparisons, inProject = false }) => {
  const ready = useClientReady();
  const cases = comparisons ?? [];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<0 | 1 | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const active = cases.find((item) => item.id === activeId) ?? cases[0];
  if (!active) return null;

  const locale: Locale = locales.includes(lang as Locale) ? lang as Locale : 'uz';
  const showPicker = !inProject || cases.length > 1;
  const index = cases.indexOf(active);
  const cycle = (step: number) => setActiveId(cases[(index + step + cases.length) % cases.length].id);
  const labelFor = (item: Comparison) => item.label || t.labels?.[item.id] || item.brand;
  const palette = colors[active.id] || ['var(--at-bg-2)', 'var(--at-bg-2)'];
  const sides = [
    { label: t.beforeLabel, image: active.oldImg },
    { label: t.afterLabel, image: active.newImg },
  ] as const;
  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = cases.length - 1;
    const next = ({
      Home: 0, End: last,
      ArrowRight: (index + 1) % cases.length,
      ArrowLeft: (index + last) % cases.length,
    } as Record<string, number>)[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActiveId(cases[next].id);
    tabRefs.current[next]?.focus();
  };

  const image = (index: number, large = false) => {
    const { image: src, label } = sides[index];
    if (index === 0 && active.kind === 'name') {
      return <span className="ba-old-name">{active.oldName}</span>;
    }
    if (!src) return null;
    const art = (
      <Image
        key={src}
        src={src}
        unoptimized={src.startsWith('/')}
        alt={`${active.brand}, ${label}`}
        fill
        sizes={large ? '90vw' : '(min-width: 1320px) 626px, (min-width: 700px) 47vw, 94vw'}
        loading={large ? 'eager' : 'lazy'}
      />
    );
    const crop = src.startsWith('/images/cms/') && src.endsWith('-comparison.jpg')
      ? region(active.id, index) : undefined;
    if (!crop) return art;
    const [x, y, w, h, nativeWidth, nativeHeight] = crop;
    return (
      <span className="ba-cut" style={{ aspectRatio: w / h }}>
        <span style={{
          width: `${100 * nativeWidth / w}%`,
          height: `${100 * nativeHeight / h}%`,
          left: `${-100 * x / w}%`,
          top: `${-100 * y / h}%`,
        }}>
          {art}
        </span>
      </span>
    );
  };

  return (
    <section className={inProject ? 'ba-showcase' : 'home-wrap ba-showcase'} id="do-posle" aria-labelledby="do-posle-title">
      <header className="ba-head scroll-mt-24" id="oldin-keyin">
        <h2 className="home-heading" id="do-posle-title">{t.title}</h2>
        {showPicker && (
          <>
            <div role="tablist" aria-label={t.casesLabel} className="ba-tabs">
              {cases.map((item, index) => (
                <button
                  key={item.id}
                  ref={(el) => { tabRefs.current[index] = el; }}
                  id={`do-posle-tab-${item.id}`}
                  role="tab"
                  disabled={!ready}
                  type="button"
                  aria-selected={item.id === active.id}
                  aria-controls="do-posle-panel"
                  tabIndex={item.id === active.id ? 0 : -1}
                  onClick={() => setActiveId(item.id)}
                  onKeyDown={(event) => navigate(event, index)}
                >
                  {labelFor(item)}
                </button>
              ))}
            </div>
            <div className="ba-picker">
              <label>
                <select disabled={!ready} aria-label={t.casesLabel} value={active.id} onChange={(event) => setActiveId(event.target.value)}>
                  {cases.map((item) => <option key={item.id} value={item.id}>{labelFor(item)}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
              <span aria-hidden="true">{index + 1} / {cases.length}</span>
              <button type="button" disabled={!ready} aria-label={t.previous} onClick={() => cycle(-1)}><ArrowLeft size={18} /></button>
              <button type="button" disabled={!ready} aria-label={t.next} onClick={() => cycle(1)}><ArrowRight size={18} /></button>
            </div>
          </>
        )}
      </header>

      <div
        id="do-posle-panel"
        role={showPicker ? 'tabpanel' : undefined}
        aria-labelledby={showPicker ? `do-posle-tab-${active.id}` : undefined}
      >
        <div
          ref={activeId === null ? undefined : revealPair}
          className="ba-pair"
          data-case={active.id}
          data-kind={active.kind}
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
            if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.8)) cycle(dx < 0 ? 1 : -1);
          }}
          key={active.id}
        >
          {sides.map(({ label }, i) => (
            <button
              className="ba-frame" type="button" disabled={!ready} key={i} aria-haspopup="dialog"
              style={{ backgroundColor: palette[i] }}
              aria-label={`${t.zoom} · ${active.brand} · ${label}`}
              onClick={() => {
                setZoom(i === 0 ? 0 : 1);
                dialog.current?.showModal();
              }}
            >
              {image(i)}
              <span className="ba-tag">{label}</span>
              <Maximize2 size={17} aria-hidden="true" />
            </button>
          ))}
          <span className="ba-arrow" aria-hidden="true"><ArrowRight size={23} /></span>
        </div>
        <div className="ba-detail">
          <p>{active.caption || t.cases?.[active.id] || t.subtitle}</p>
          {!inProject && active.slug && <Link href={getLocalizedPath(locale, `/portfolio/${active.slug}`)} className="home-work-link">
            {t.viewCase?.replace('{brand}', active.brand)}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>}
        </div>
      </div>

      <dialog
        className="ba-viewer"
        ref={dialog}
        aria-label={active.brand}
        onClose={() => setZoom(null)}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            setZoom(e.key === 'ArrowLeft' ? 0 : 1);
          }
        }}
      >
        <div className="ba-tools">
          {sides.map(({ label }, i) => (
            <button key={i} type="button" aria-pressed={zoom === i} onClick={() => setZoom(i === 0 ? 0 : 1)}>
              {label}
            </button>
          ))}
          <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        {zoom !== null && (
          <div className="ba-full" data-side={zoom} style={{ backgroundColor: palette[zoom] }}>
            {image(zoom, true)}
          </div>
        )}
      </dialog>
    </section>
  );
};

export default BeforeAfter;
