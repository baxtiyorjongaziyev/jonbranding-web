'use client';

import type { FC } from 'react';
import Image from 'next/image';
import { useState } from 'react';

interface ProcessVideoDictionary {
  eyebrow: string;
  title: string;
  description: string;
  play: string;
  posterAlt: string;
  fallbackHint: string;
  fallbackCta: string;
  iframeTitle: string;
}

const ProcessVideo: FC<{ dictionary: ProcessVideoDictionary }> = ({ dictionary }) => {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <section
      aria-labelledby="process-video-title"
      className="bg-[var(--at-bg)] py-16 sm:py-20 lg:py-24 border-b border-[var(--at-line)]"
    >
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-3 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2554FF]">
            {dictionary.eyebrow}
          </div>
          <h2 id="process-video-title" className="text-balance text-3xl font-bold tracking-tight text-[#0A0B0E] sm:text-5xl">
            {dictionary.title}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-[#4B5563]">{dictionary.description}</p>
        </div>

        <div className="mx-auto mt-10 max-w-4xl">
          <div className="relative overflow-hidden rounded-3xl border border-[#E5E7EB] bg-[#0A0B0E] shadow-[0_24px_60px_-16px_rgba(10,11,14,0.14)]">
            <div className="relative aspect-video w-full">
              {showVideo ? (
                <iframe
                  src="https://player.vimeo.com/video/1109613592?h=6e85b42502&autoplay=1&title=0&byline=0&portrait=0&dnt=1"
                  className="absolute inset-0 h-full w-full"
                  width="1280"
                  height="720"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  title={dictionary.iframeTitle}
                />
              ) : (
                <button
                  type="button"
                  data-testid="process-video-play"
                  aria-label={dictionary.play}
                  onClick={() => setShowVideo(true)}
                  className="group absolute inset-0 block h-full w-full overflow-hidden text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#2554FF]"
                >
                  <Image
                    src="/images/cms/corporate-process.webp"
                    alt={dictionary.posterAlt}
                    fill
                    sizes="(max-width: 896px) calc(100vw - 32px), 896px"
                    className="object-cover transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                  />
                  <span className="absolute inset-0 bg-slate-950/45 transition-colors motion-reduce:transition-none group-hover:bg-slate-950/35" />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="inline-flex items-center gap-3 rounded-full border border-white/40 bg-black/50 px-6 py-4 text-sm font-bold backdrop-blur-md transition-transform duration-200 motion-reduce:transition-none group-hover:scale-105 group-hover:bg-[#2554FF] group-hover:border-[#2554FF] motion-reduce:group-hover:scale-100">
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                        <path d="M3 1.5 16 9 3 16.5Z" />
                      </svg>
                      {dictionary.play}
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4 text-center sm:flex-row sm:text-left">
            <p className="text-sm text-[#4B5563]">{dictionary.fallbackHint}</p>
            <a
              href="#process"
              data-testid="process-video-fallback"
              className="shrink-0 text-sm font-semibold text-[#2554FF] hover:text-[#1D4ED8] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2554FF]"
            >
              {dictionary.fallbackCta} →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessVideo;
