'use client';

import { useId, useRef, useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import { useClientReady } from '@/hooks/use-client-ready';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { defaultHome, type HomeFilm } from '@/lib/home-content';
import { MediaDialog } from './media-dialog';

export interface AgencyFilmProps {
  dictionary: typeof import('@/locales/uz.json')['processVideo'];
  close: string;
  lang: Locale;
  wideFilm?: HomeFilm;
  phoneFilm?: HomeFilm;
}

// Keep phone layouts in portrait even when a visitor turns their phone sideways.
const phone = '(max-width: 767px), (pointer: coarse) and (max-height: 500px) and (max-width: 960px)';
function duration(seconds?: number) {
  return seconds ? Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') : null;
}

export function AgencyFilm({
  dictionary: t, close, lang, compact, wideFilm = defaultHome.agencyWide, phoneFilm = defaultHome.agencyPhone,
}: AgencyFilmProps & { compact?: boolean }) {
  const player = useRef<HTMLDialogElement>(null);
  const labelId = useId();
  const ready = useClientReady();
  const [format, setFormat] = useState<'wide' | 'portrait' | null>(null);
  const [failed, setFailed] = useState(false);

  const film = format === 'portrait' ? phoneFilm : wideFilm;
  const wideDuration = duration(wideFilm.seconds);
  const phoneDuration = duration(phoneFilm.seconds);

  return (
    <>
      <button
        type="button"
        disabled={!ready}
        data-testid={compact ? 'hero-video-play' : 'process-video-play'}
        aria-labelledby={labelId}
        aria-describedby={labelId + '-description'}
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
            <source media={phone} srcSet={phoneFilm.poster} />
            <Image
              src={wideFilm.poster}
              alt={t.posterAlt}
              fill
              unoptimized
              className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]"
            />
          </picture>
        )}
        <span id={labelId} className={compact ? 'inline-flex items-center gap-2' : 'home-play'}>
          <Play size={15} fill="currentColor" aria-hidden="true" />
          {t.shortLabel}{' '}
          {wideDuration === phoneDuration
            ? <span className="tabular-nums">{wideDuration}</span>
            : <>
                <span className="tabular-nums md:hidden">{phoneDuration}</span>
                <span className="hidden tabular-nums md:inline">{wideDuration}</span>
              </>}
        </span>
      </button>
      <span id={labelId + '-description'} hidden>{t.play}</span>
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
            src={film.file}
            poster={film.poster}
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
