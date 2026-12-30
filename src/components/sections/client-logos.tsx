'use client';

import { useEffect, useMemo, useRef, useState, type FC } from 'react';
import { clientsLabel, projectsLabel, yearsLabel } from '@/lib/company-facts';
import type { Brand } from '@/lib/types';
import { defaultHome } from '@/lib/home-content';
import { staticBrands } from '@/lib/static-data';
import cloudflareImageLoader from '@/lib/image-loader';

// The two displayed widths are 96px and 128px. Resolve each logo once,
// including the high-density options, and reuse it for the scrolling copy.
function logoProps(src: string) {
  if (/\.svg(?:$|\?)/i.test(src)) return { src };
  const widths = src.startsWith('https://cdn.sanity.io/images/')
    ? [96, 128, 192, 256, 384, 512]
    : [96, 128, 256, 384, 640];
  const candidates = widths.map(width => cloudflareImageLoader({ src, width, quality: 75 }));
  return {
    sizes: '(max-width: 767px) 96px, 128px',
    srcSet: candidates.map((url, i) => `${url} ${widths[i]}w`).join(', '),
    src: candidates[widths.indexOf(256)],
  };
}

function groupLogos(items: Brand[], priority: string[]) {
  const visible = items.filter(brand => brand.logo && !brand.hiddenInHero);
  const brands = [
    ...priority.map(name => visible.find(brand => brand.name === name)),
    ...visible.filter(brand => !priority.includes(brand.name)),
  ].flatMap(brand => brand?.logo ? [{ name: brand.name, image: logoProps(brand.logo) }] : []);
  return [0, 1].map(row => brands.filter((_, index) => index % 2 === row)).filter(row => row.length);
}

interface Props {
  items?: Brand[];
  priority?: string[];
  title: string;
  pauseLabel: string;
  resumeLabel: string;
  facts?: Pick<typeof import('@/locales/uz.json')['atelier'], 'years_label' | 'clients_label' | 'projects_label'>;
}

const ClientLogos: FC<Props> = ({ title, pauseLabel, resumeLabel, facts, items = staticBrands, priority = defaultHome.featuredBrands }) => {
  const rows = useMemo(() => groupLogos(items, priority), [items, priority]);
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      // The second track is decorative. Add it once, only when the
      // animation can actually run, then keep it for seamless resumes.
      if (entry.isIntersecting) setStarted(true);
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  if (!rows.length) return null;
  return (
    <section ref={sectionRef} aria-label={title} className="client-logos home-clients overflow-hidden border-y border-[var(--at-line)] py-12 md:py-20" data-running={visible && !paused}>
      <div className="home-wrap mb-10 flex flex-wrap items-center justify-between gap-7 md:mb-14">
        <h2>{title}</h2>
        {facts && (
          <dl className="flex w-full justify-between gap-4 sm:w-auto sm:gap-14">
            {[
              [yearsLabel(), facts.years_label],
              [clientsLabel, facts.clients_label],
              [projectsLabel, facts.projects_label],
            ].map(([value, label]) => (
              <div className="flex flex-col-reverse justify-end gap-1" key={label}>
                <dt className="text-sm text-[var(--at-ink-2)]">{label}</dt>
                <dd className="text-3xl font-medium tracking-tight tabular-nums md:text-4xl">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="space-y-5 md:space-y-7">
        {rows.map((row, index) => (
          <div key={index} className="client-logos-row overflow-hidden" data-direction={index === 1 ? 'right' : 'left'}>
            <div className="client-logos-track">
              {(started ? [false, true] : [false]).map((clone) => (
                <div key={String(clone)} className={`client-logos-group${clone ? ' client-logos-clone' : ''}`} aria-hidden={clone || undefined}>
                  {row.map((brand) => (
                    <div key={brand.name} className="flex h-14 w-24 shrink-0 items-center justify-center md:h-16 md:w-32">
                      <img
                        alt={clone ? '' : brand.name}
                        width={180}
                        height={100}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain grayscale hover:grayscale-0"
                        sizes={brand.image.sizes}
                        srcSet={brand.image.srcSet}
                        src={brand.image.src}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 text-center motion-reduce:hidden">
        <button type="button" aria-pressed={paused} onClick={() => setPaused((value) => !value)} className="min-h-11 rounded-full px-5 text-xs text-[var(--at-ink-2)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--at-accent)]">
          {paused ? resumeLabel : pauseLabel}
        </button>
      </div>
    </section>
  );
};

export default ClientLogos;
