'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import type { Locale } from '@/lib/dictionaries';

const directory = '/images/book-lessons';
const lessons = {
  savod: ['sign', 'cup', 'books'],
  conversation: ['need', 'when', 'who', 'budget'],
} as const;

type LessonText = {
  title: string;
  intro: string;
  chapters: { title: string; text: string }[];
  unavailable: string;
};

export default function BookLesson({ lesson, lang, copy }: {
  lesson: keyof typeof lessons;
  lang: Locale;
  copy: LessonText;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const pictures = lesson === 'savod' ? lessons.savod : lessons.conversation;
  const secondsPerChapter = 6;

  function addCaptions(video: HTMLVideoElement) {
    if (video.textTracks.length) return;
    const track = video.addTextTrack('captions', copy.title, lang);
    track.mode = 'showing';
    copy.chapters.forEach(({ text }, index) => {
      track.addCue(new VTTCue(index * secondsPerChapter, (index + 1) * secondsPerChapter, text));
    });
  }

  async function playChapter(index: number) {
    const video = player.current;
    if (!video) return;
    video.currentTime = index * secondsPerChapter;
    try {
      await video.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
    }
  }

  return (
    <section aria-label={copy.title} className="my-8 grid items-center gap-5 rounded-3xl border border-[#E5E7EB] bg-white p-4 sm:p-6 lg:grid-cols-2 lg:gap-10">
      <div className="min-w-0 lg:col-start-2 lg:row-start-1">
        <h2 className="text-2xl font-semibold tracking-tight text-[#0A0B0E] sm:text-3xl">{copy.title}</h2>
        <p className="mt-2 max-w-prose text-base leading-6 text-[#4B5563]">{copy.intro}</p>
      </div>
      <div className="min-w-0 self-center lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <video
          ref={player}
          src={`/videos/book-lessons/${lesson}.mp4`}
          poster={`${directory}/${pictures[0]}.webp`}
          aria-label={copy.title}
          controls
          playsInline
          preload="none"
          onLoadedMetadata={event => { addCaptions(event.currentTarget); }}
          onPlaying={() => { setFailed(false); }}
          onError={() => { setFailed(true); }}
          onTimeUpdate={event => {
            const chapter = Math.floor(event.currentTarget.currentTime / secondsPerChapter);
            setActive(Math.min(pictures.length - 1, chapter));
          }}
          className="aspect-[4/3] w-full rounded-2xl bg-slate-950"
        />
        {failed && <p role="status" className="mt-2 text-sm text-[#4B5563]">{copy.unavailable}</p>}
      </div>
      <ol className="grid min-w-0 gap-1 lg:col-start-2">
        {copy.chapters.map(({ title, text }, index) => (
          <li key={title}>
            <button
              type="button"
              aria-current={index === active ? 'step' : undefined}
              onClick={() => { void playChapter(index); }}
              className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-[#2554FF] aria-current:bg-blue-50"
            >
              <Image unoptimized src={`${directory}/${pictures.at(index)}.webp`} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-md object-cover" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#0A0B0E]"><span className="mr-2 font-mono text-xs text-[#2554FF]">0:{String(index * secondsPerChapter).padStart(2, '0')}</span>{title}</span>
                <span className="block text-sm leading-5 text-[#4B5563]">{text}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
