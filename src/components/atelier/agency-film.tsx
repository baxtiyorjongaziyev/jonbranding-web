'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { MediaDialog } from './media-dialog';

export interface AgencyFilmProps {
  dictionary: typeof import('@/locales/uz.json')['processVideo'];
  close: string;
  lang: Locale;
}

// Keep phone layouts in portrait even when a visitor turns their phone sideways.
const phone = '(max-width: 767px), (pointer: coarse) and (max-height: 500px) and (max-width: 960px)';
const film = '/videos/agency/jon-portfolio-';

export function AgencyFilm({ dictionary: t, close, lang, compact }: AgencyFilmProps & { compact?: boolean }) {
  const player = useRef<HTMLDialogElement>(null);
  const [ready, setReady] = useState(false);
  const [format, setFormat] = useState<'wide' | 'portrait' | null>(null);
  const [failed, setFailed] = useState(false);

  // The server-rendered poster can be visible before its click handler is attached.
  useEffect(() => { setReady(true); }, []);

  return (
    <>
      <button
        type="button"
        disabled={!ready}
        data-testid={compact ? 'hero-video-play' : 'process-video-play'}
        aria-label={t.play}
        aria-haspopup="dialog"
        onClick={() => {
          // Select one file on demand. Rotation during playback must not restart the film.
          setFormat(window.matchMedia(phone).matches ? 'portrait' : 'wide');
          player.current?.showModal();
        }}
        className={compact ? 'home-work-link' : 'agency-poster group'}
      >
        {!compact && (
          <picture className="absolute inset-0">
            <source media={phone} srcSet={`${film}portrait.webp`} />
            <Image
              src={`${film}wide.webp`}
              alt={t.posterAlt}
              fill
              unoptimized
              className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]"
            />
          </picture>
        )}
        <span className={compact ? 'inline-flex items-center gap-2' : 'home-play'}>
          <Play size={15} fill="currentColor" aria-hidden="true" />
          {t.shortLabel} <span className="tabular-nums">0:24</span>
        </span>
      </button>
      <MediaDialog
        player={player}
        title={t.videoTitle}
        close={close}
        wide={format === 'wide'}
        onClose={() => {
          setFormat(null);
          setFailed(false);
        }}
      >
        {failed ? (
          <div role="alert" className="grid h-full content-center justify-items-center gap-4 px-6 text-center">
            <p>{t.videoError}</p>
            <a className="underline underline-offset-4" href={getLocalizedPath(lang, '/portfolio')}>{t.portfolioLink}</a>
          </div>
        ) : format && (
          <video
            src={`${film}${format}.mp4`}
            poster={`${film}${format}.webp`}
            aria-label={t.videoTitle}
            playsInline
            controls
            autoPlay
            preload="none"
            onError={() => setFailed(true)}
          />
        )}
      </MediaDialog>
    </>
  );
}
