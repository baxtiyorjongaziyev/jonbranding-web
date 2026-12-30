'use client';

import Image from 'next/image';
import { Linkedin, Play } from 'lucide-react';
import { useRef, useState, type FC } from 'react';
import { defaultHome, type HomeFilm } from '@/lib/home-content';
import { MediaDialog } from '@/components/atelier/media-dialog';
import type { FounderDictionary } from '@/lib/types/dictionary';

interface Props {
  dictionary: FounderDictionary;
  intro: string;
  film?: HomeFilm;
  linkedin?: string;
  close: string;
}

const Founder: FC<Props> = ({ dictionary, intro, close, film = defaultHome.founder, linkedin = defaultHome.linkedin }) => {
  const player = useRef<HTMLDialogElement>(null);
  const [showVideo, setShowVideo] = useState(false);
  if (!dictionary) return null;
  const title = dictionary.videoAlt ?? dictionary.title;
  return (
    <section id="founder" className="home-founder" aria-labelledby="founder-heading">
      <div className="home-wrap">
        <div className="home-portrait">
          <a
            href={film.file}
            data-testid="founder-video-play"
            aria-haspopup="dialog"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !player.current?.showModal) return;
              event.preventDefault();
              setShowVideo(true);
              player.current.showModal();
            }}
            className="group absolute inset-0"
          >
            <Image
              src={film.poster}
              alt=""
              fill
              unoptimized
              className="object-cover object-[50%_35%]"
            />
            <span className="home-play">
              <Play size={16} fill="currentColor" aria-hidden="true" />
              {dictionary.videoButton}
            </span>
          </a>
          <MediaDialog player={player} title={title || intro} close={close} onClose={() => setShowVideo(false)}>
            {showVideo && (
              <video
                aria-label={title}
                controls
                autoPlay
                playsInline
                poster={film.poster}
                src={film.file}
              />
            )}
          </MediaDialog>
        </div>
        <div>
          <h2 id="founder-heading" className="home-heading">{title}</h2>
          <p id="founder-intro">{intro}</p>
          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="home-work-link w-fit"
          >
            <Linkedin size={17} aria-hidden="true" /> LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
};

export default Founder;
