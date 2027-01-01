'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { usePublishedSection } from '@/components/website-text';
import type { Locale } from '@/lib/i18n/locale';
import copy from '@/locales/resources/naming.json';

export default function NamingChecklist({ lang }: { lang: Locale }) {
  const t = usePublishedSection(lang, 'namingChecklist', copy[lang]);
  const [checked, setChecked] = useState<string[]>([]);
  const next = t.items.find(([title]) => !checked.includes(title));
  return (
    <section id="neyming-chek-list" aria-labelledby="name-check-heading"
      className="mx-auto w-full max-w-5xl scroll-mt-24 bg-white px-4 py-14 text-[#0A0B0E] sm:px-8 md:py-20">
      <p className="mb-3 font-semibold text-[#1D4ED8]">{t.kicker}</p>
      <h2 id="name-check-heading" className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{t.title}</h2>
      <p className="mb-6 mt-3 max-w-2xl text-base leading-relaxed text-[#4B5563]">{t.lead}</p>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
        <p role="status" className="max-w-prose text-base">
          <strong className="mr-3 inline-block tabular-nums text-[#1D4ED8]">{checked.length} / {t.items.length}</strong>
          {next ? <>{t.next} · {next[0]}</> : t.done}
        </p>
        <button type="button" onClick={() => setChecked([])} disabled={!checked.length}
          className="min-h-12 text-sm font-semibold underline underline-offset-4 focus-visible:outline-2 disabled:text-gray-500">
          {t.reset}
        </button>
      </div>
      <ul className="divide-y divide-gray-200 border-y border-gray-300">
        {t.items.map(([title, test], index) => (
          <li key={title}>
            <label htmlFor={`name-check-${index}`} aria-label={`${title}. ${test}`}
              className="flex min-h-12 cursor-pointer items-start gap-4 py-4">
              <input id={`name-check-${index}`} type="checkbox" checked={checked.includes(title)}
                onChange={() => setChecked(previous => previous.includes(title)
                  ? previous.filter(item => item !== title) : [...previous, title])}
                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#2554FF] focus-visible:outline-2 focus-visible:outline-offset-4" />
              <span className="grid flex-1 gap-1 text-base leading-relaxed md:grid-cols-[minmax(9rem,1fr)_3fr] md:gap-6">
                <strong className="font-semibold">{title}</strong>
                <span className="text-[#4B5563]">{test}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a href="#patent-chek-list"
          className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#2554FF] px-5 py-3 text-base font-semibold text-white hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-4">
          <Download size={18} aria-hidden="true" />
          {t.download} · PDF
        </a>
        <p className="max-w-sm text-sm leading-relaxed text-[#4B5563]">{t.gate} {t.notice}</p>
      </div>
    </section>
  );
}
