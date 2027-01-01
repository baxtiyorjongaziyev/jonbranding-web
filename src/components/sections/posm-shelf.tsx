'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { usePublishedSection } from '@/components/website-text';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { cn } from '@/lib/utils';
import copy from '@/locales/resources/shelf.json';

export default function PosmShelf({ lang }: { lang: Locale }) {
  const [format, setFormat] = useState(0);
  const t = usePublishedSection(lang, 'posmShelf', copy[lang]);
  const [label, heading, hint] = t.variants[format];
  return (
    <section id="posm-javon" aria-labelledby="shelf-title"
      className="scroll-mt-24 border-y border-gray-200 bg-white py-14 text-[#0A0B0E] md:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 id="shelf-title" className="max-w-3xl text-balance text-3xl font-semibold tracking-tight md:text-4xl">{t.title}</h2>
        <p className="mb-7 mt-3 max-w-2xl text-base leading-relaxed text-[#4B5563]">{t.intro}</p>
        <div className="grid items-start gap-x-10 gap-y-5 lg:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-wrap gap-2 lg:col-start-2 lg:row-start-1" role="group" aria-labelledby="shelf-title">
            {t.variants.map(([name], index) => (
              <button key={name} type="button" aria-pressed={format === index} aria-controls="shelf-preview shelf-caption"
                onClick={() => setFormat(index)}
                className={cn('min-h-12 rounded-full border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2554FF]',
                  format === index ? 'border-[#0A0B0E] bg-[#0A0B0E] text-white' : 'border-gray-300 hover:border-[#2554FF]')}>
                {name}
              </button>
            ))}
          </div>
          <figure className="min-w-0 lg:col-start-1 lg:row-span-3 lg:row-start-1">
            <div id="shelf-preview" className="relative isolate aspect-[6/5] overflow-hidden bg-gray-100 [container-type:inline-size]">
              <Image src="/images/cms/packaging-shelf.webp" alt={t.alt} fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover object-top" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[11%] border-t-2 border-white bg-gradient-to-b from-zinc-200 via-zinc-100 to-zinc-300 shadow-md" />
              <div aria-hidden="true" className="absolute inset-0 font-semibold">
                {format === 0 && (
                  <div className="absolute inset-x-0 bottom-[1.5%] flex h-[8.5%] items-center justify-around bg-[#0A0B0E] text-[3.2cqw] text-white">
                    <span className="tracking-widest">ESVIRO</span><span>{t.label}</span><span className="tracking-widest">ESVIRO</span>
                  </div>
                )}
                {format === 1 && (
                  <div className="absolute bottom-[5%] left-[51%] h-[30%] w-[25%] origin-bottom -rotate-6">
                    <div className="absolute bottom-0 left-1/2 h-[46%] w-[6%] bg-white/80 shadow-md" />
                    <div className="absolute inset-0 grid place-items-center rounded-full border-[0.7cqw] border-white bg-[#0A0B0E] text-[3.6cqw] text-white shadow-xl">{t.label}</div>
                  </div>
                )}
                {format === 2 && (
                  <div className="absolute bottom-[5%] left-[3%] flex h-[68%] w-[14%] items-center justify-center border-r-[0.8cqw] border-white bg-[#0A0B0E] text-white shadow-xl [transform:perspective(55cqw)_rotateY(30deg)]">
                    <span className="rotate-180 text-[5.2cqw] tracking-widest [writing-mode:vertical-rl]">ESVIRO</span>
                  </div>
                )}
              </div>
            </div>
            <figcaption className="mt-3 text-sm leading-relaxed text-[#4B5563]">{t.caption}</figcaption>
          </figure>
          <div id="shelf-caption" aria-live="polite" aria-atomic="true" className="min-w-0 lg:col-start-2">
            <h3 className="text-xl font-semibold tracking-tight"><span className="sr-only">{label} · </span>{heading}</h3>
            <p className="mt-2 max-w-xl leading-relaxed text-[#4B5563]">{hint}</p>
          </div>
          <Link href={getLocalizedPath(lang, '/xizmatlar/posm-materiallar#posm-tariffs')}
            className="inline-flex min-h-12 items-center font-semibold text-[#1D4ED8] underline underline-offset-4 lg:col-start-2">{t.more}</Link>
        </div>
      </div>
    </section>
  );
}
