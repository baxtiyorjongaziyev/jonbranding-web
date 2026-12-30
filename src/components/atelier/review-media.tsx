'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import { Play, VolumeX } from 'lucide-react';
import { useClientReady } from '@/hooks/use-client-ready';
import { MediaDialog } from './media-dialog';
import type { Locale } from '@/lib/i18n/locale';
import { cn } from '@/lib/utils';
import type { Testimonial } from '@/lib/types';
import { presentTestimonial } from '@/lib/testimonial-presentation';
import thumbnails from '@/lib/review-thumbnails.json';

type PlayingAudio = RefObject<HTMLAudioElement | null>;

const hosts = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);

function vimeoPlayer(source?: string) {
  if (!source) return;
  try {
    const url = new URL(source);
    if (url.protocol !== 'https:' || !hosts.has(url.hostname)) return;
    const match = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?\/?$/i);
    if (!match) return;
    const player = new URL(`https://player.vimeo.com/video/${match[1]}`);
    // Unlisted reviews require the privacy hash on the player URL.
    const hash = url.searchParams.get('h') || match[2];
    if (hash) player.searchParams.set('h', hash);
    player.searchParams.set('autoplay', '1');
    player.searchParams.set('dnt', '1');
    return player.href;
  } catch {
    return;
  }
}

function fileSource(item: Testimonial) {
  if (item.videoFileUrl) return item.videoFileUrl;
  if (item.videoUrl?.startsWith('/videos/')) return item.videoUrl;
  if (/^https:\/\/cdn\.sanity\.io\/files\//.test(item.videoUrl || '')) return item.videoUrl;
}

export type ReviewTitles = Pick<typeof import('@/locales/uz.json')['reviewsPage'], 'round' | 'video'>;

export function reviewGroups(items: Testimonial[], titles: ReviewTitles) {
  const list = items.map(presentTestimonial);
  // Keep the CMS order in each section, including when an editor changes a video's shape.
  const playable = list.filter((item) => fileSource(item) || vimeoPlayer(item.videoUrl));
  const videos = [
    { id: 'aylana', label: titles.round, items: playable.filter(item => item.roundVideo) },
    { id: 'video', label: titles.video, items: playable.filter(item => !item.roundVideo) },
  ].filter(group => group.items.length);
  const rest = list.filter((item) => !item.videoUrl && !item.videoFileUrl);
  const audio = rest.filter((item) => item.audioFileUrl || item.audioUrl);
  const text = rest.filter((item) => !item.audioFileUrl && !item.audioUrl && item.quote?.trim());
  return { videos, audio, text };
}

function formatDuration(seconds?: number) {
  return seconds && seconds > 0
    ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
    : null;
}

const portraits = { cover: 'review-photo', avatar: 'review-avatar', poster: 'review-round-poster' };
const smallCovers: Record<string, { src: string; variant: string }> = thumbnails;

function ReviewPortrait({ item, variant = 'cover' }: { item: Testimonial; variant?: keyof typeof portraits }) {
  const compact = variant === 'avatar';
  const thumbnail = smallCovers[item.image];
  const duration = formatDuration(item.durationSeconds);
  return (
    <span className={cn(portraits[variant], !compact && item.roundVideo && 'review-note')} aria-hidden="true">
      <span className="review-portrait">
        {item.image ? (
          <picture>
            {thumbnail?.variant === variant && (
              <source
                media={compact ? undefined : '(max-width: 519px)'}
                srcSet={thumbnail.src}
                type="image/webp"
              />
            )}
            <Image
              src={item.image}
              style={item.focus ? { objectPosition: `${item.focus[0] * 100}% ${item.focus[1] * 100}%` } : undefined}
              alt=""
              fill
              unoptimized={item.image.startsWith('/')}
              sizes={compact ? '76px' : '(max-width: 639px) 46vw, (max-width: 1279px) 30vw, 300px'}
            />
          </picture>
        ) : (item.avatar || item.name.slice(0, 1))}
      </span>
      {variant === 'cover' && (
        <span className="review-play">
          <Play size={16} fill="currentColor" />
          {item.roundVideo && <>{duration}<VolumeX size={15} /></>}
        </span>
      )}
    </span>
  );
}

interface VideosProps {
  items: Testimonial[];
  playing: PlayingAudio;
  watch: string;
  controls: typeof import('@/locales/uz.json')['atelier']['roundVideo'];
  lang: Locale;
  close: string;
  rail?: RefObject<HTMLDivElement | null>;
}

export function ReviewVideos({ items, playing, watch, close, rail, controls, lang }: VideosProps) {
  const ready = useClientReady();
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Testimonial | null>(null);
  const [aspect, setAspect] = useState<'portrait' | 'square' | 'wide'>('portrait');
  const file = active && fileSource(active);
  const round = Boolean(active?.roundVideo && file);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!round) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.source === frame.current?.contentWindow
        && event.data === 'close-media') dialog.current?.close();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [round]);
  return (
    <>
      <div ref={rail} className={rail ? 'review-rail' : 'review-grid'}>
        {items.map((item) => (
          <button
            key={item._id || item.videoUrl || item.videoFileUrl}
            type="button"
            disabled={!ready}
            className={cn('review-cover', item.roundVideo && 'review-round-cover')}
            aria-haspopup="dialog"
            onClick={() => {
              playing.current?.pause();
              setActive(item);
              dialog.current?.showModal();
            }}
          >
            <ReviewPortrait item={item} />
            <span className="sr-only">
              {watch} {item.roundVideo && formatDuration(item.durationSeconds)} ·{' '}
            </span>
            <span className="review-name">{item.name}</span>{' '}
            {item.company && <span className="review-company">{item.company}</span>}
          </button>
        ))}
      </div>
      <MediaDialog
        player={dialog}
        title={active?.name || watch}
        close={close}
        round={round}
        square={round || aspect === 'square'}
        wide={aspect === 'wide'}
        onClose={() => { setActive(null); setAspect('portrait'); }}
      >
        {active && round && <ReviewPortrait item={active} variant="poster" />}
        {active && (round && file ? (
          <iframe
            ref={frame}
            className="review-round-frame"
            title={active.name}
            src={`/assets/round-video/player.html?v=643125b2b2#${new URLSearchParams({ ...controls, lang, src: file })}`}
            allow="autoplay"
            referrerPolicy="no-referrer"
          />
        ) : file ? (
          <video
            controls
            autoPlay
            playsInline
            src={file}
            aria-label={active.name}
            onLoadedMetadata={({ currentTarget: video }) => {
              const { videoWidth: w, videoHeight: h } = video;
              setAspect(w === h ? 'square' : w > h ? 'wide' : 'portrait');
            }}
          />
        ) : (
          <iframe
            src={vimeoPlayer(active.videoUrl)}
            title={active.name}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ))}
      </MediaDialog>
    </>
  );
}

interface VoiceControls {
  playing: PlayingAudio;
  listen: string;
  retry: string;
}

function ReviewAudio({ item, playing: playingRef, listen, retry }: VoiceControls & { item: Testimonial }) {
  const player = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<'idle' | 'active' | 'retry'>('idle');
  const label = state === 'retry' ? retry : listen;
  const duration = state === 'retry' ? null : formatDuration(item.durationSeconds);
  const source = item.audioFileUrl || item.audioUrl;
  const fail = () => setState('retry');
  const active = state === 'active';

  function start() {
    // WebKit may ignore preload="none". Attach sources inside this user gesture.
    flushSync(() => setState('active'));
    const audio = player.current;
    if (!audio) return;
    audio.focus({ preventScroll: true });
    audio.play().catch(() => {
      if (audio.error && audio === player.current) fail();
    });
  }

  const content = (
    <>
      <Play size={16} fill="currentColor" aria-hidden="true" />
      <span>{label}</span>{' '}
      {duration && <span>{duration}</span>}
      <span className="sr-only"> · {item.name}</span>
    </>
  );

  return (
    <div className="review-audio">
      {!active && (item.audioMp3Url ? (
        <a
          href={item.audioMp3Url}
          className="review-listen"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            start();
          }}
        >
          {content}
        </a>
      ) : (
        <button type="button" className="review-listen" onClick={start}>
          {content}
        </button>
      ))}
      <audio
        ref={player}
        controls
        hidden={!active}
        preload="none"
        aria-label={item.name}
        onPlay={(event) => {
          if (playingRef.current !== event.currentTarget) playingRef.current?.pause();
          playingRef.current = event.currentTarget;
        }}
      >
        {active && (
          <>
            <source
              src={source}
              type={item.audioMp3Url ? 'audio/ogg; codecs="opus"' : undefined}
              onError={item.audioMp3Url ? undefined : fail}
            />
            {item.audioMp3Url && <source src={item.audioMp3Url} type="audio/mpeg" onError={fail} />}
          </>
        )}
      </audio>
    </div>
  );
}

export function ReviewEntries({ items, playing, listen, retry }: VoiceControls & { items: Testimonial[] }) {
  return (
    <div className="review-list">
      {items.map((item) => (
        <figure key={item._id || item.name}>
          <figcaption>
            <ReviewPortrait item={item} variant="avatar" />
            <span>
              <span className="review-name">{item.name}</span>
              {item.company && <span className="review-company">{item.company}</span>}
            </span>
          </figcaption>
          <div>
            {item.quote && <blockquote>{item.quote}</blockquote>}
            {(item.audioFileUrl || item.audioUrl) && (
              <ReviewAudio
                key={item.audioFileUrl || item.audioUrl}
                item={item} playing={playing} listen={listen} retry={retry}
              />
            )}
          </div>
        </figure>
      ))}
    </div>
  );
}
