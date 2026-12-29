'use client';

import uzGoals from '@/locales/service-goals-uz.json';
import ruGoals from '@/locales/service-goals-ru.json';
import enGoals from '@/locales/service-goals-en.json';
import zhGoals from '@/locales/service-goals-zh.json';

import { getLeadAttribution } from '@/lib/lead-attribution';
import { postLead } from '@/lib/lead-request';
import React, { FC, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { HoneypotField } from '@/components/ui/honeypot-field';
import { generateEventId, getGaClientId, trackEvent, trackLead } from '@/lib/analytics';
import { isValidPhone, normalizePhone } from '@/lib/lead-contact';
import type { ServicePageContent } from './types';
import { formatServicePrice, getServiceLandingCopy, type ServiceLang } from './ui-copy';

const mono = { fontFamily: 'var(--font-mono), "JetBrains Mono", monospace', letterSpacing: '0.12em' } as const;

const GOALS: Record<ServiceLang, typeof uzGoals> = {
  uz: uzGoals,
  ru: ruGoals,
  en: enGoals,
  zh: zhGoals,
};

/** Bitta bosqichli ariza: ism, telefon, kompaniya, izoh → `/api/submit-form`. */
export const ServiceLeadForm: FC<{
  content: ServicePageContent;
  lang?: ServiceLang;
  formRef: React.RefObject<HTMLDivElement | null>;
  phoneRef: React.RefObject<HTMLInputElement | null>;
}> = ({ content, formRef, phoneRef, lang = 'uz' }) => {
  const { source, serviceKey, serviceName, price, priceValue } = content;
  const copy = getServiceLandingCopy(lang).lead;
  const priceText = formatServicePrice(price, content.priceFrom, lang);
  const goals = GOALS[lang] ?? GOALS.uz;
  const options: Record<string, string[]> = goals.options;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState('');
  const [company, setCompany] = useState('');
  const [comment, setComment] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; submit?: string }>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const started = useRef(false);

  const onStart = () => {
    if (started.current) return;
    started.current = true;
    trackEvent({ action: 'service_form_start', category: 'Service Form', label: serviceKey, source });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (name.trim().length < 2) nextErrors.name = copy.nameError;
    if (!isValidPhone(phone)) nextErrors.phone = copy.phoneError;
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.phone) return;

    setSending(true);
    const eventId = generateEventId('lead');
    const gaClientId = getGaClientId();
    const summary = [
      `${copy.summaryService}: ${serviceName} (${priceText})`,
      goal,
      company && `${copy.summaryCompany}: ${company}`,
      comment && `${copy.summaryComment}: ${comment}`,
    ]
      .filter(Boolean)
      .join(' | ');

    trackEvent({ action: 'service_form_submit', category: 'Service Form', label: serviceKey, event_id: eventId, source, value: priceValue });

    let result: { ok?: boolean; eventId?: string } = {};
    try {
      const res = await postLead('/api/submit-form', {
        signal: AbortSignal.timeout(15000),
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...getLeadAttribution(),
          fullName: name.trim(),
          phone: normalizePhone(phone),
          role: serviceName,
          packageSummary: summary.slice(0, 900),
          serviceKeys: [serviceKey],
          totalPrice: priceValue,
          source,
          lang,
          eventId,
          gaClientId,
          pageLocation: window.location.href,
          ctaSource: `${source}_form`,
          companyWebsite: honeypot,
        }),
      });
      result = await res.json().catch(() => ({}));
      if (!res.ok || result.ok !== true) throw new Error('submit failed');
    } catch {
      setErrors({ submit: copy.submitError });
      setSending(false);
      return;
    }

    trackLead({
      source,
      value: priceValue,
      eventId: result.eventId || eventId,
      serverTracked: true,
      gaClientId,
      service: serviceName,
      form_name: source,
      cta_source: `${source}_form`,
    });
    setSending(false);
    setDone(true);
  };

  const inputCls =
    'w-full rounded-xl border border-neutral-200 bg-white px-4 py-3.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20';

  if (done) {
    return (
      <div ref={formRef} role="status" className="rounded-3xl bg-white p-8 text-center text-neutral-900 sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <Check className="h-7 w-7" />
        </div>
        <p className="mt-5 text-xl font-bold">{copy.doneTitle}</p>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">{copy.doneDesc}</p>
      </div>
    );
  }

  return (
    <div ref={formRef} className="scroll-mt-24 rounded-3xl bg-white p-6 text-neutral-900 sm:p-8">
      <p className="text-[11px] uppercase text-neutral-400" style={mono}>
        {serviceName} · {priceText}
      </p>
      <p className="mt-2 text-lg font-bold">{copy.header}</p>
      <form onSubmit={handleSubmit} onChange={onStart} className="mt-6 space-y-3" noValidate>
        <HoneypotField value={honeypot} onChange={setHoneypot} />
        <div>
          <input className={inputCls} placeholder={copy.namePlaceholder} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!errors.name} />
          {errors.name ? <p className="mt-1 text-xs text-red-600">{errors.name}</p> : null}
        </div>
        <div>
          <input
            ref={phoneRef}
            className={inputCls}
            placeholder={copy.phonePlaceholder}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={!!errors.phone}
          />
          {errors.phone ? <p className="mt-1 text-xs text-red-600">{errors.phone}</p> : null}
        </div>
        <input className={inputCls} placeholder={copy.companyPlaceholder} value={company} onChange={(e) => setCompany(e.target.value)} />
        {options[serviceKey] && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{goals.label}</legend>
            <div className="flex flex-wrap gap-2">
              {options[serviceKey].map((option) => (
                <button type="button" key={option} aria-pressed={goal === option}
                  className="min-h-11 rounded-xl border border-gray-200 px-3 py-2 text-left text-sm aria-pressed:border-[#2554FF] aria-pressed:bg-blue-50 aria-pressed:text-[#1D4ED8]"
                  onClick={() => { onStart(); setGoal(goal === option ? '' : option); }}>
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <textarea className={`${inputCls} min-h-[96px] resize-y`} placeholder={copy.commentPlaceholder} value={comment} onChange={(e) => setComment(e.target.value)} />
        {errors.submit ? <p role="alert" className="text-xs text-red-600">{errors.submit}</p> : null}
        <button
          type="submit"
          disabled={sending}
          className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-black px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
        >
          {sending ? copy.sending : copy.submit}
          {!sending ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
        <p className="text-center text-[11px] text-neutral-400">{copy.footnote}</p>
      </form>
    </div>
  );
};
