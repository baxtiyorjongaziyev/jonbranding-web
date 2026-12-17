'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import type uz from '@/locales/uz.json';
import { cn } from '@/lib/utils';

type Copy = typeof uz.websiteDevelopment;

export default function WebsiteLanding({ copy: c, exampleHref }: { copy: Copy; exampleHref: string }) {
  const [choice, setChoice] = useState<number | null>(null);
  const choices = [
    [c.single, c.landing, c.singleWhy, c.singleMap],
    [c.multiple, c.corporate, c.multipleWhy, c.multipleMap],
    [c.unsure, c.unsure, c.unsureWhy],
  ];
  const selected = choice === null ? null : choices[choice];
  const request = (section: string, label: string) => {
    const service = selected ? [c.title, selected[1]].join(' — ') : c.title;
    window.dispatchEvent(new CustomEvent('openContactModal', {
      detail: { service, source: 'website_development', intent: 'project', section, ctaText: label },
    }));
  };
  const action = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#2554FF] px-6 py-4 font-semibold text-white hover:bg-[#1D4ED8]';
  const wrap = 'mx-auto max-w-[1320px] px-5 md:px-10';
  return (
    <div className="bg-white text-[#0A0B0E]">
      <section className={cn(wrap, 'grid items-center gap-12 pb-16 pt-28 md:py-32 lg:grid-cols-[1.15fr_1fr]')}>
        <div>
          <h1 className="text-sm font-semibold uppercase tracking-widest text-[#2554FF]">{c.title}</h1>
          <p className="mt-6 text-balance text-4xl font-semibold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">{c.headline}</p>
          <p className="my-8 max-w-xl text-lg leading-relaxed text-gray-600">{c.lead}</p>
          <button type="button" onClick={() => request('hero', c.cta)} className={action}>{c.cta}<ArrowUpRight aria-hidden /></button>
        </div>
        <div className="rounded-3xl bg-slate-50 p-5 sm:p-9">
          <h2 id="website-goal" className="text-2xl font-semibold">{c.question}</h2>
          <div role="group" aria-labelledby="website-goal" className="my-6 space-y-2">
            {choices.map(([goal], index) => (
              <button key={goal} type="button" aria-pressed={index === choice} onClick={() => setChoice(index)}
                className={cn('flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left font-medium',
                  index === choice ? 'border-[#2554FF] bg-white text-[#1D4ED8]' : 'border-gray-200 bg-white hover:border-[#2554FF]')}>
                {goal}{index === choice && <Check aria-hidden className="shrink-0" />}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="border-t border-gray-200 pt-5">
            {selected ? (
              <>
                {choice !== 2 && <h3 className="text-xl font-semibold">{selected[1]}</h3>}
                <p className="mt-2 leading-relaxed text-gray-700">{selected[2]}</p>
                {selected[3] && <p className="mt-4 text-sm leading-loose"><strong className="block">{c.structure}</strong>{selected[3]}</p>}
                <button type="button" className="mt-3 min-h-11 font-semibold text-[#1D4ED8] underline underline-offset-4" onClick={() => request('selector', c.ask)}>{c.ask}</button>
              </>
            ) : <p className="leading-relaxed text-gray-600">{c.description} {c.note}</p>}
          </div>
        </div>
      </section>
      <section className={cn(wrap, 'pb-20')}>
        <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">{c.benefits}</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {[[c.explain, c.explainBody], [c.trust, c.trustBody], [c.capture, c.captureBody]].map(([title, body], i) => (
            <div key={title} className="border-t border-gray-200 pt-5">
              <span aria-hidden className="font-mono text-[#2554FF]">0{i + 1}</span>
              <h3 className="mb-3 mt-6 text-2xl font-semibold">{title}</h3>
              <p className="leading-relaxed text-gray-600">{body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-[#0A0B0E] py-16 text-white">
        <div className={cn(wrap, 'grid gap-6 md:grid-cols-2')}>
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">{c.demo}</h2>
          <div><p className="max-w-lg text-lg leading-relaxed">{c.demoBody}</p>
            <Link className="mt-4 inline-flex min-h-12 items-center gap-2 underline underline-offset-4" href={exampleHref} target="_blank" rel="noopener">{c.example}<ArrowUpRight aria-hidden /></Link>
          </div>
        </div>
      </section>
      <section className={cn(wrap, 'grid gap-12 py-20 lg:grid-cols-2')}>
        <div>
          {[[c.start,c.startBody],[c.cost,c.note],[c.update,c.updateBody],[c.hosting,c.hostingBody]].map(([q,a]) => (
            <details key={q} className="group border-b border-gray-200">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-6 text-lg font-semibold">{q}<Plus aria-hidden className="shrink-0 group-open:rotate-45" /></summary>
              <p className="pb-6 leading-relaxed text-gray-600">{a}</p>
            </details>
          ))}
        </div>
        <div className="lg:pl-12">
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">{c.close}</h2>
          <p className="my-6 text-lg text-gray-600">{c.follow}</p>
          <button type="button" onClick={() => request('footer', c.ask)} className={action}>{c.ask}<ArrowUpRight aria-hidden /></button>
        </div>
      </section>
    </div>
  );
}
