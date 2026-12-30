'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { Testimonial } from '@/lib/types';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { followInitialSection } from '@/lib/follow-initial-section';
import { ReviewEntries, ReviewVideos, reviewGroups } from '@/components/atelier/review-media';

interface Props {
  testimonials: Testimonial[];
  lang: Locale;
  dictionary: typeof import('@/locales/uz.json')['reviewsPage'];
  close: string;
  controls: typeof import('@/locales/uz.json')['atelier']['roundVideo'];
}

export default function ReviewsClient({ testimonials, lang, dictionary: t, close, controls }: Props) {
  const playing = useRef<HTMLAudioElement>(null);
  useEffect(() => followInitialSection('.reviews-page'), []);
  const { videos, audio, text } = reviewGroups(testimonials, t);
  const sections = [
    ...videos,
    { id: 'audio', label: t.audio, items: audio },
    { id: 'text', label: t.text, items: text },
  ].filter((section) => section.items.length > 0);

  const contact = () => {
    playing.current?.pause();
    window.dispatchEvent(new CustomEvent('openContactModal', {
      detail: { source: 'otzivlar', section: 'reviews', intent: 'consultation' },
    }));
  };

  return (
    <div className="reviews-page">
      <div className="home-wrap">
        <Link href={getLocalizedPath(lang, '/')} className="home-work-link w-fit">
          <ArrowLeft size={18} aria-hidden="true" /> {t.back}
        </Link>
        <header>
          <h1>{t.title}</h1>
          <nav aria-label={t.title}>
            {sections.map(({ id, label, items }) => (
              <a key={id} href={`#${id}`} className="home-work-link">
                {label} <span>{items.length}</span>
              </a>
            ))}
          </nav>
        </header>
        {sections.map(({ id, label, items }) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{label}</h2>
            {id === 'aylana' || id === 'video' ? (
              <ReviewVideos items={items} playing={playing} watch={t.watch} close={close} controls={controls} lang={lang} />
            ) : (
              <ReviewEntries items={items} playing={playing} listen={t.listen} retry={controls.retry} />
            )}
          </section>
        ))}
        <div className="review-contact">
          <h2>{t.ctaTitle}</h2>
          <button type="button" onClick={contact} className="home-contact">
            {t.ctaText} <ArrowUpRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
