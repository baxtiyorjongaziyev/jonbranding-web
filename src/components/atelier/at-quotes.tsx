'use client';

import { type FC, type RefObject, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useClientReady } from '@/hooks/use-client-ready';
import type { Testimonial } from '@/lib/types';
import { ArrowLeft, ArrowRight, ArrowUpRight, Minus, Plus } from 'lucide-react';
import { ReviewEntries, ReviewVideos, reviewGroups, type ReviewTitles } from './review-media';
import {
  staticTestimonials,
  staticTestimonialsEn,
  staticTestimonialsRu,
  staticTestimonialsZh,
} from '@/lib/static-data';

export interface ATQuotesProps {
  dictionary: Pick<typeof import('@/locales/uz.json')['atelier'],
    'quotes_title' | 'reviews_previous' | 'reviews_next' | 'reviews_all' | 'reviews_more' | 'reviews_less' | 'video_label' | 'video_close' | 'roundVideo'>;
  testimonials?: Testimonial[];
  titles: ReviewTitles;
  lang: Locale;
}

type RowProps = Pick<ATQuotesProps, 'dictionary' | 'lang'> & {
  group: ReturnType<typeof reviewGroups>['videos'][number];
  playing: RefObject<HTMLAudioElement | null>;
};

function VideoRow({ group, playing, dictionary, lang }: RowProps) {
  const rail = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const [scrollable, setScrollable] = useState(false);
  const id = `${group.id}-sharhlar`;

  useEffect(() => {
    const strip = rail.current;
    if (!strip || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      setScrollable(strip.scrollWidth > strip.clientWidth + 1);
    });
    observer.observe(strip);
    return () => observer.disconnect();
  }, [group.items.length]);

  const move = (direction: number) => {
    const strip = rail.current;
    if (!strip) return;
    const end = strip.scrollWidth - strip.clientWidth;
    const next = strip.scrollLeft + direction * strip.clientWidth;
    const atStart = direction < 0 && strip.scrollLeft <= 1;
    const atEnd = direction > 0 && strip.scrollLeft >= end - 1;
    strip.scrollTo({ left: atStart ? end : atEnd ? 0 : next, behavior: reduce ? 'instant' : 'smooth' });
  };

  return (
    <section id={id} className="review-row" aria-labelledby={`${id}-title`}>
      <div className="review-row-heading">
        <h3 id={`${id}-title`}>{group.label} <span>{group.items.length}</span></h3>
        {scrollable && (
          <div className="review-controls">
            <button type="button" aria-label={`${dictionary.reviews_previous} · ${group.label}`} onClick={() => move(-1)}>
              <ArrowLeft size={22} aria-hidden="true" />
            </button>
            <button type="button" aria-label={`${dictionary.reviews_next} · ${group.label}`} onClick={() => move(1)}>
              <ArrowRight size={22} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <ReviewVideos
        items={group.items}
        controls={dictionary.roundVideo}
        lang={lang}
        rail={rail}
        playing={playing}
        watch={dictionary.video_label}
        close={dictionary.video_close}
      />
    </section>
  );
}

export const ATQuotes: FC<ATQuotesProps> = ({
  dictionary,
  titles,
  testimonials: testimonialsProp,
  lang,
}) => {
  const ready = useClientReady();
  const [expanded, setExpanded] = useState(false);
  const [apiTestimonials, setApiTestimonials] = useState<Testimonial[] | null>(null);
  const playing = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // A pre-rendered list is the deployed CMS snapshot; do not start SSR again
    // just to request the same testimonials on a Free Worker.
    if (testimonialsProp) return;
    let cached: string | null = null;
    try { cached = sessionStorage.getItem(`testimonials_${lang}`); } catch { /* Storage can be unavailable in an installed browser. */ }
    if (cached) {
      try {
        setApiTestimonials(JSON.parse(cached));
        return;
      } catch {}
    }
    fetch(`/api/testimonials?lang=${lang}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.testimonials?.length) {
          setApiTestimonials(data.testimonials);
          try {
            sessionStorage.setItem(`testimonials_${lang}`, JSON.stringify(data.testimonials));
          } catch {}
        }
      })
      .catch(() => {});
  }, [lang, testimonialsProp]);

  const list =
    testimonialsProp
      ? testimonialsProp
      : apiTestimonials && apiTestimonials.length > 0
        ? apiTestimonials
        : (() => {
            switch (lang) {
              case 'ru':
                return staticTestimonialsRu;
              case 'en':
                return staticTestimonialsEn;
              case 'zh':
                return staticTestimonialsZh;
              default:
                return staticTestimonials;
            }
          })();

  const { videos, audio, text } = reviewGroups(list, titles);
  const reviews = [...audio, ...text];
  const showReviews = expanded || !videos.length;

  return (
    <section className="home-wrap home-reviews" id="sharhlar" aria-labelledby="reviews-heading">
      <div className="work-heading">
        <h2 id="reviews-heading">{dictionary.quotes_title}</h2>
      </div>
      {videos.map(group => (
        <VideoRow key={group.id} group={group} playing={playing} dictionary={dictionary} lang={lang} />
      ))}
      <div className="review-links">
        {reviews.length > 0 && videos.length > 0 && (
          <button
            type="button"
            disabled={!ready}
            aria-expanded={expanded}
            aria-controls="written-reviews"
            className="home-work-link"
            onClick={() => {
              if (expanded) playing.current?.pause();
              setExpanded(!expanded);
            }}
          >
            {expanded ? dictionary.reviews_less : dictionary.reviews_more}
            {expanded ? <Minus aria-hidden="true" size={18} /> : <Plus aria-hidden="true" size={18} />}
          </button>
        )}
        <Link className="home-work-link" href={getLocalizedPath(lang, '/otzivlar')}>
          {dictionary.reviews_all} <ArrowUpRight aria-hidden="true" size={18} />
        </Link>
      </div>
      <div id="written-reviews" hidden={!showReviews}>
        <ReviewEntries
          items={reviews}
          playing={playing}
          listen={dictionary.roundVideo.play}
          retry={dictionary.roundVideo.retry}
        />
      </div>
    </section>
  );
};
