'use client';

import { ArrowUpRight } from 'lucide-react';
import { useSalesFlow } from '@/components/website-text';
import HomeInquiry, { type InquiryLabels } from '@/components/atelier/home-inquiry';
import type { Locale } from '@/lib/i18n/locale';

interface Props { onOpen: () => void; lang?: string; compact?: boolean; inquiry?: InquiryLabels; }

export default function AtFinalCta({ onOpen, lang = 'uz', compact = false, inquiry }: Props) {
  const l = useSalesFlow(lang).final;
  if (compact) {
    return (
      <section className="home-end">
        <div className="home-wrap">
          <div>
            <h2 id="inquiry-title">{l.h2a} <em>{l.h2b}</em></h2>
            <p>{l.body} {l.bodyStrong}</p>
          </div>
          {inquiry ? <HomeInquiry lang={lang as Locale} copy={inquiry} onOpen={onOpen} /> : (
            <button type="button" className="home-contact" onClick={onOpen}>
              {l.cta} <ArrowUpRight size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-16 md:py-24 overflow-hidden bg-[#08090C] border-t border-white/10">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(37,84,255,0.2) 0%, transparent 70%)' }} />
      <div className="relative max-w-[1320px] mx-auto px-5 text-center">
        <div className="inline-block mb-6 px-4 py-2 rounded-full text-xs tracking-widest uppercase font-[family-name:var(--font-mono)] text-white/80 border border-white/10">{l.badge}</div>
        <h2 className="font-bold leading-[1.07] mb-6 text-white text-balance" style={{ fontSize: 'clamp(2.125rem, 5.5vw, 5.25rem)', letterSpacing: '-0.035em' }}>
          {l.h2a}<br />
          <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, color: 'color-mix(in srgb, var(--at-accent), white 45%)' }}>{l.h2b}</span>
        </h2>
        <p className="mx-auto mb-10 text-lg leading-relaxed text-white/70" style={{ maxWidth: 520 }}>
          {l.body}{' '}
          <strong className="text-white font-semibold">{l.bodyStrong}</strong>
        </p>
        <div className="flex justify-center mb-10">
          <button onClick={onOpen} className="inline-flex items-center gap-2 font-semibold rounded-full px-8 py-4 text-base bg-[#2554FF] hover:bg-[#1C46E6] text-white shadow-[0_18px_40px_-10px_rgba(37,84,255,0.45)] transition hover:-translate-y-0.5">
            {l.cta}
            <ArrowUpRight aria-hidden="true" className="size-5 shrink-0" />
          </button>
        </div>
        <div className="mx-auto grid max-w-xl grid-cols-3 gap-2 border-t border-white/10 pt-6">
          {l.stats.map((m, i) => (
            <div key={i} className="flex flex-col justify-between gap-1 text-center">
              <div className="mb-1 uppercase tracking-wide font-[family-name:var(--font-mono)] text-[10px] sm:tracking-widest text-white/70">{m.k}</div>
              <div className="font-semibold text-base leading-tight text-white sm:text-xl">
                {m.v}{m.s}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
