'use client';

import uzGoals from '@/locales/service-goals-uz.json';
import ruGoals from '@/locales/service-goals-ru.json';
import enGoals from '@/locales/service-goals-en.json';
import zhGoals from '@/locales/service-goals-zh.json';

import { getLeadAttribution } from '@/lib/lead-attribution';
import { postLead } from '@/lib/lead-request';
import React, { FC, useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { EnquiryError } from '@/components/sales/enquiry-error';
import { usePublishedSection } from '@/components/website-text';
import { HoneypotField } from '@/components/ui/honeypot-field';
import { generateEventId, getGaClientId, trackEvent, trackLead } from '@/lib/analytics';
import { intakePhone, validIntakeName } from '@/lib/intake-validation';
import type { ServicePageContent } from './types';
import type { ServiceLeadFormCopy, ServiceLang } from './ui-copy';

const GOALS: Record<ServiceLang, typeof uzGoals> = {
  uz: uzGoals,
  ru: ruGoals,
  en: enGoals,
  zh: zhGoals,
};

/** Bitta bosqichli ariza: ism, telefon, kompaniya, izoh → `/api/submit-form`. */
export const ServiceLeadForm: FC<{
  content: ServicePageContent;
  copy: ServiceLeadFormCopy;
  priceText: string;
  lang?: ServiceLang;
  formRef: React.RefObject<HTMLDivElement | null>;
}> = ({ content, copy, priceText, formRef, lang = 'uz' }) => {
  const { source, serviceKey, serviceName, priceValue } = content;
  const goals = usePublishedSection(lang, 'serviceGoals', GOALS[lang] ?? GOALS.uz);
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
  const id = useId();
  const started = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const retryId = useRef<string | undefined>(undefined);
  const busy = useRef(false);

  useEffect(() => {
    if (done) formRef.current?.focus();
    else if (errors.submit) {
      errorRef.current?.focus({ preventScroll: true });
      errorRef.current?.scrollIntoView?.({ block: 'center', behavior: 'instant' });
    }
  }, [done, errors.submit, formRef]);

  const onStart = () => {
    if (started.current) return;
    started.current = true;
    trackEvent({ action: 'service_form_start', category: 'Service Form', label: serviceKey, source });
  };

  const edited = (field?: 'name' | 'phone') => {
    onStart();
    retryId.current = undefined;
    setErrors((current) => ({
      ...current,
      ...(field && { [field]: undefined }),
      submit: undefined,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    const number = intakePhone(phone);
    const nextErrors: typeof errors = {};
    if (!validIntakeName(name)) nextErrors.name = copy.nameError;
    if (!number) nextErrors.phone = copy.phoneError;
    setErrors(nextErrors);
    if (nextErrors.name || !number) {
      const invalid = nextErrors.name ? nameRef.current : phoneRef.current;
      invalid?.focus({ preventScroll: true });
      const height = window.visualViewport?.height ?? window.innerHeight;
      if (height < 520) {
        invalid?.scrollIntoView?.({ block: 'center', behavior: 'instant' });
      } else {
        // Let the service summary scroll above the fields when both errors wrap.
        const target = height < 640 ? event.currentTarget : formRef.current;
        target?.scrollIntoView?.({ block: 'start', behavior: 'instant' });
      }
      return;
    }

    busy.current = true;
    setSending(true);
    const eventId = retryId.current ?? generateEventId('lead');
    retryId.current = eventId;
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
          phone: number,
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
      busy.current = false;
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

  const fieldClass =
    'min-h-11 w-full scroll-mb-32 rounded-md border border-neutral-400 bg-white px-3 py-2 text-base text-neutral-900 placeholder:text-neutral-500 focus:border-[#2554FF] focus:outline-2 focus:outline-offset-1 focus:outline-[#2554FF] aria-invalid:border-red-600';

  if (done) {
    return (
      <div ref={formRef} data-service-lead="" tabIndex={-1} role="status"
        className="scroll-mb-36 rounded-2xl bg-white px-5 py-8 text-center text-neutral-900 sm:p-12">
        <Check className="mx-auto h-7 w-7 text-[#2554FF]" aria-hidden="true" />
        <p className="mt-4 text-xl font-bold">{copy.doneTitle}</p>
        <p className="mt-2 text-base text-neutral-600">{copy.doneDesc}</p>
      </div>
    );
  }

  return (
    <div ref={formRef} data-service-lead="" className="rounded-2xl bg-white p-3 text-neutral-900 min-[360px]:p-4 sm:p-7">
      <p className="text-sm font-medium leading-snug text-neutral-600">{serviceName} · {priceText}</p>
      <h3 id={id + '-title'} className="mt-1 text-lg font-semibold leading-tight min-[360px]:text-xl">{copy.header}</h3>
      <form method="post" aria-labelledby={id + '-title'} onSubmit={handleSubmit} className="mt-3" noValidate aria-busy={sending}>
        <HoneypotField value={honeypot} onChange={setHoneypot} />
        <fieldset disabled={sending} className="min-w-0">
          <div className="space-y-2.5">
            <div>
              <label htmlFor={id + '-name'} className="mb-1 block text-sm font-medium">{copy.namePlaceholder}</label>
              <input
                ref={nameRef} name="name" id={id + '-name'} className={fieldClass}
                autoComplete="name" required maxLength={100} enterKeyHint="next"
                value={name} onChange={(e) => { setName(e.target.value); edited('name'); }}
                aria-invalid={!!errors.name} aria-describedby={errors.name ? id + '-name-error' : undefined}
              />
              {errors.name && <p id={id + '-name-error'} role="alert" className="mt-1 text-sm text-red-700">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor={id + '-phone'} className="mb-1 block text-sm font-medium">{copy.phoneLabel}</label>
              <input
                ref={phoneRef} name="phone" id={id + '-phone'} className={fieldClass}
                type="tel" inputMode="tel" autoComplete="tel" placeholder={copy.phonePlaceholder}
                required maxLength={32} enterKeyHint="done"
                value={phone} onChange={(e) => { setPhone(e.target.value); edited('phone'); }}
                aria-invalid={!!errors.phone} aria-describedby={errors.phone ? id + '-phone-error' : undefined}
              />
              {errors.phone && <p id={id + '-phone-error'} role="alert" className="mt-1 text-sm text-red-700">{errors.phone}</p>}
            </div>
          </div>
          <details className="group my-1">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-[#1D4ED8]">
              {copy.more} <ChevronDown size={18} className="shrink-0 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="space-y-3 pb-3">
              {options[serviceKey] && (
                <fieldset>
                  <legend className="mb-1 text-sm font-medium">{goals.label}</legend>
                  <div className="flex flex-wrap gap-2">
                    {options[serviceKey].map((option) => (
                      <button type="button" key={option} aria-pressed={goal === option}
                        className="min-h-11 rounded-md border border-neutral-400 px-3 py-2 text-left text-sm aria-pressed:border-[#2554FF] aria-pressed:bg-blue-50 aria-pressed:text-[#1D4ED8]"
                        onClick={() => { edited(); setGoal(goal === option ? '' : option); }}>
                        {option}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              <label className="block text-sm font-medium">
                <span className="mb-1 block">{copy.companyPlaceholder}</span>
                <input name="organization" autoComplete="organization" className={fieldClass}
                  maxLength={150} value={company} onChange={(e) => { setCompany(e.target.value); edited(); }} />
              </label>
              <label className="block text-sm font-medium">
                <span className="mb-1 block">{copy.commentPlaceholder}</span>
                <textarea name="comment" rows={3} maxLength={500} className={fieldClass}
                  value={comment} onChange={(e) => { setComment(e.target.value); edited(); }} />
              </label>
            </div>
          </details>
          {errors.submit && (
            <EnquiryError errorRef={errorRef} message={errors.submit} source={`${source}_form_error`} />
          )}
          <button type="submit"
            className="inline-flex min-h-12 w-full scroll-mb-40 items-center justify-center gap-2 rounded-md bg-[#2554FF] px-2 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 min-[360px]:px-3 min-[360px]:text-base">
            {sending ? copy.sending : copy.submit}
            {!sending && <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
          </button>
          <p className="mt-2 text-center text-xs text-neutral-600">{copy.footnote}</p>
        </fieldset>
      </form>
    </div>
  );
};
