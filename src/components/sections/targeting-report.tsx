'use client';

import { useState } from 'react';
import { usePublishedSection } from '@/components/website-text';
import type { Locale } from '@/lib/i18n/locale';
import copy from '@/locales/resources/targeting.json';

const empty = ['', '', '', ''];

function readNumber(raw: string, index: number) {
  const value = raw.trim().replace(',', '.');
  if (!value) return null;
  const valid = index === 0 ? /^\d{1,13}(\.\d{1,2})?$/ : /^\d{1,10}$/;
  return valid.test(value) ? Number(value) : Number.NaN;
}

export function evaluateCampaign(fields: string[]) {
  const parsed = fields.map((value, index) => readNumber(value, index));
  const [spend, leads, qualified, buyers] = parsed;
  const counts = parsed.slice(1).filter(value => value !== null);
  if (parsed.some(Number.isNaN) || counts.some((value, i) => i > 0 && value > counts[i - 1])) return null;
  const divide = (value: number | null, by: number | null) => value !== null && by ? value / by : null;
  return [divide(spend, leads), divide(spend, qualified), divide(spend, buyers), divide(buyers, leads)];
}

export default function TargetingReport({ lang }: { lang: Locale }) {
  const t = usePublishedSection(lang, 'targetingReport', copy[lang]);
  const [fields, setFields] = useState(empty);
  const results = evaluateCampaign(fields);
  const money = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 1 });
  return (
    <section id="targeting-report" aria-labelledby="report-title"
      className="scroll-mt-24 border-t border-gray-200 bg-white px-5 py-14 text-[#0A0B0E] md:py-20">
      <div className="mx-auto max-w-5xl">
        <p className="mb-3 font-semibold text-[#1D4ED8]">{t.kicker}</p>
        <h2 id="report-title" className="max-w-3xl text-balance text-3xl font-semibold tracking-tight md:text-4xl">{t.title}</h2>
        <p className="mb-7 mt-3 max-w-2xl leading-relaxed text-[#4B5563]">{t.lead}</p>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {[[t.cost, '+44%'], [t.qualified, '−14%']].map(([label, value]) => (
            <div key={label} className="border-t border-[#0A0B0E] pt-4">
              <dt className="font-medium">{label}</dt>
              <dd className="mt-2 text-5xl font-semibold tracking-tight tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm text-[#4B5563]">{t.note}</p>
        <p className="mt-5 max-w-3xl leading-relaxed">{t.explain}</p>
        <div className="mt-10 border-t border-gray-200 pt-8">
          <h3 className="text-2xl font-semibold tracking-tight">{t.calc}</h3>
          <p id="campaign-hint" className="mt-2 max-w-2xl text-[#4B5563]">{t.hint}</p>
          <div className="mt-6 grid gap-7 md:grid-cols-2">
            <fieldset className="grid min-w-0 gap-4" aria-label={t.calc} aria-describedby={results ? 'campaign-hint' : 'campaign-error'}>
              {t.fields.map((field, i) => (
                <label key={field} className="grid gap-1.5 font-medium">
                  {field}
                  <input type="text" autoComplete="off" spellCheck={false} inputMode={i === 0 ? 'decimal' : 'numeric'}
                    className="ym-disable-keys ph-no-capture min-h-12 w-full rounded-lg border border-gray-400 bg-white px-3 text-base tabular-nums focus-visible:outline-2 focus-visible:outline-[#2554FF]"
                    data-clarity-mask="true" value={fields[i]} maxLength={16}
                    onChange={event => {
                      const value = event.currentTarget.value;
                      setFields(prev => prev.map((item, index) => index === i ? value : item));
                    }} />
                </label>
              ))}
              {!results && <p id="campaign-error" role="alert" className="font-medium">{t.error}</p>}
              <button type="button" disabled={fields.every(value => !value)} onClick={() => setFields(empty)}
                className="min-h-12 justify-self-start font-semibold text-[#1D4ED8] underline underline-offset-4 disabled:text-gray-500">
                {t.reset}
              </button>
            </fieldset>
            <div className="min-w-0 bg-[#0A0B0E] p-6 text-white sm:p-8" data-clarity-mask="true">
              <dl aria-live="polite" className="divide-y divide-white/25">
                {[t.cost, t.qualified, t.order, t.rate].map((label, i) => {
                  const value = results?.[i];
                  return (
                    <div key={label} className="py-4 first:pt-0">
                      <dt className="text-sm text-gray-200">{label}</dt>
                      <dd className="mt-1 break-words text-2xl font-medium tabular-nums">
                        {value == null ? '—' : i === 3 ? percent.format(value) : money.format(value) + ' UZS'}
                      </dd>
                    </div>
                  );
                })}
              </dl>
              <p className="mt-3 text-sm text-gray-300">{t.empty}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
