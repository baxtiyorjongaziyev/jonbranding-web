'use client';

import Image from 'next/image';
import { Linkedin, Play } from 'lucide-react';
import { useRef, useState, type FC } from 'react';
import { MediaDialog } from '@/components/atelier/media-dialog';
import type { FounderDictionary } from '@/lib/types/dictionary';

interface Props {
  dictionary: FounderDictionary;
  intro: string;
  close: string;
}

const Founder: FC<Props> = ({ dictionary, intro, close }) => {
  const player = useRef<HTMLDialogElement>(null);
  const [showVideo, setShowVideo] = useState(false);
  if (!dictionary) return null;
  const title = dictionary.videoAlt ?? dictionary.title;
  return (
    <section id="founder" className="home-founder" aria-labelledby="founder-heading">
      <div className="home-wrap">
        <div className="home-portrait">
          <button
            type="button"
            data-testid="founder-video-play"
            aria-haspopup="dialog"
            onClick={() => {
              setShowVideo(true);
              player.current?.showModal();
            }}
            className="group absolute inset-0"
          >
            <Image
              src="/videos/agency/baxtiyorjon-men-haqimda.webp"
              alt=""
              fill
              unoptimized
              className="object-cover object-[50%_35%]"
            />
            <span className="home-play">
              <Play size={16} fill="currentColor" aria-hidden="true" />
              {dictionary.videoButton}
            </span>
          </button>
          <MediaDialog player={player} title={title || intro} close={close} onClose={() => setShowVideo(false)}>
            {showVideo && (
              <video
                aria-label={title}
                controls
                autoPlay
                playsInline
                poster="/videos/agency/baxtiyorjon-men-haqimda.webp"
                src="/videos/agency/baxtiyorjon-men-haqimda.mp4"
              />
            )}
          </MediaDialog>
        </div>
        <div>
          <h2 id="founder-heading" className="home-heading">{title}</h2>
          <p id="founder-intro">{intro}</p>
          <a
            href="https://www.linkedin.com/in/baxtiyorjongaziyev/"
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
