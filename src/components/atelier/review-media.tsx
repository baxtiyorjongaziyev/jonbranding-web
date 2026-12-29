'use client';

import { type RefObject, useRef, useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import { MediaDialog } from './media-dialog';
import type { Testimonial } from '@/lib/types';
import { presentTestimonial } from '@/lib/testimonial-presentation';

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

export function reviewGroups(items: Testimonial[]) {
  const list = items.map(presentTestimonial);
  const videos = list.filter((item) => fileSource(item) || vimeoPlayer(item.videoUrl));
  const rest = list.filter((item) => !item.videoUrl && !item.videoFileUrl);
  const audio = rest.filter((item) => item.audioFileUrl || item.audioUrl);
  const text = rest.filter((item) => !item.audioFileUrl && !item.audioUrl && item.quote?.trim());
  return { videos, audio, text };
}

interface VideosProps {
  items: Testimonial[];
  playing: PlayingAudio;
  watch: string;
  close: string;
  rail?: RefObject<HTMLDivElement | null>;
}

export function ReviewVideos({ items, playing, watch, close, rail }: VideosProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Testimonial | null>(null);
  const [aspect, setAspect] = useState<'portrait' | 'square' | 'wide'>('portrait');
  const file = active && fileSource(active);
  return (
    <>
      <div ref={rail} className={rail ? 'review-rail' : 'review-grid'}>
        {items.map((item) => (
          <button
            key={item._id || item.videoUrl || item.videoFileUrl}
            type="button"
            className="review-cover"
            aria-label={`${watch} · ${item.name}`}
            aria-haspopup="dialog"
            onClick={() => {
              playing.current?.pause();
              setActive(item);
              dialog.current?.showModal();
            }}
          >
            <span className="review-photo">
              {item.image && (
                <Image
                  src={item.image}
                  alt=""
                  fill
                  unoptimized={item.image.startsWith('/')}
                  className="object-cover"
                  sizes="(max-width: 639px) 46vw, (max-width: 1279px) 30vw, 300px"
                />
              )}
              <span><Play size={16} fill="currentColor" aria-hidden="true" /></span>
            </span>
            <span className="review-name">{item.name}</span>
            {item.company && <span className="review-company">{item.company}</span>}
          </button>
        ))}
      </div>
      <MediaDialog
        player={dialog}
        title={active?.name || watch}
        close={close}
        square={aspect === 'square'}
        wide={aspect === 'wide'}
        onClose={() => { setActive(null); setAspect('portrait'); }}
      >
        {active && (file ? (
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

export function ReviewEntries({ items, playing }: { items: Testimonial[]; playing: PlayingAudio }) {
  return (
    <div className="review-list">
      {items.map((item) => (
        <figure key={item._id || item.name}>
          <figcaption>
            <span className="review-name">{item.name}</span>
            <span className="review-company">{item.company}</span>
          </figcaption>
          <div>
            {item.quote && <blockquote>{item.quote}</blockquote>}
            {(item.audioFileUrl || item.audioUrl) && (
              <audio
                controls
                preload="none"
                aria-label={item.name}
                src={item.audioFileUrl || item.audioUrl}
                onPlay={(event) => {
                  if (playing.current !== event.currentTarget) playing.current?.pause();
                  playing.current = event.currentTarget;
                }}
              />
            )}
          </div>
        </figure>
      ))}
    </div>
  );
}
