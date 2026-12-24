'use client';

import { type FC, type FormEvent, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Check, Download, Phone } from 'lucide-react';
import { HoneypotField } from '@/components/ui/honeypot-field';
import { generateEventId, getGaClientId, trackEvent, trackLead } from '@/lib/analytics';
import type { Locale } from '@/lib/i18n/locale';
import { intakePhone, validIntakeName } from '@/lib/intake-validation';
import { getLeadAttribution } from '@/lib/lead-attribution';
import copy from '@/locales/resources/patent-check.json';

export const PATENT_MAGNET_SOURCE = 'magnet_patent_check';

type Props = {
  lang: Locale;
  /** Qaysi sahifada turgani: CRM izohi va analitikada ko'rinadi (masalan `neyming`, `blog`). */
  placement: string;
  /** `article` — maqola ustunida, `section` — xizmat sahifasida to'liq kenglikda. */
  variant?: 'section' | 'article';
  /** Sahifada 7 qadamli nom sinovi ham bor: uning PDF'i ham shu raqam evaziga ochiladi. */
  withNaming?: boolean;
};

type Request = 'pdf' | 'call';

/** "Nomingiz patentdan o'tadimi?" chek-listi: ism va telefon raqami evaziga PDF. */
const PatentNameMagnet: FC<Props> = ({ lang, placement, variant = 'section', withNaming = false }) => {
  const t = copy[lang];
  const article = variant === 'article';
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<{ name?: string; contact?: string; submit?: string }>({});
  const [sending, setSending] = useState(false);
  const [pdfKey, setPdfKey] = useState('');
  const done = Boolean(pdfKey);
  const [called, setCalled] = useState(false);
  const started = useRef(false);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const pdf = (file: 'nom-patent' | 'neyming') => `/magnets/${file}-${lang}.pdf?k=${pdfKey}`;
  const label = `${PATENT_MAGNET_SOURCE}_${placement}`;

  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  const send = async (kind: Request) => {
    const eventId = generateEventId('lead');
    const gaClientId = getGaClientId();
    const response = await fetch('/api/submit-form', {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...getLeadAttribution(),
        fullName: name.trim(),
        phone: intakePhone(contact),
        role: 'Patent: nom tekshiruvi',
        // Sotuvchi bir qarashda ko'rsin: bu tayyor buyurtma emas, chek-list olgan odam.
        packageSummary: kind === 'pdf'
          ? 'Chek-list oldi: “Nomingiz patentdan o‘tadimi?” (PDF)'
          : 'Chek-listdan keyin 20 daqiqalik bepul suhbat so‘radi. Qo‘ng‘iroq kutyapti.',
        offerType: 'lead_magnet',
        serviceKeys: ['patent'],
        source: kind === 'pdf' ? PATENT_MAGNET_SOURCE : `${PATENT_MAGNET_SOURCE}_call`,
        section: placement,
        lang,
        eventId,
        gaClientId,
        pageLocation: window.location.href,
        pagePath: window.location.pathname,
        ctaSource: label,
        companyWebsite: honeypot,
      }),
    });
    const result: { ok?: boolean; eventId?: string; pdfKey?: string } = await response.json().catch(() => ({}));
    if (!response.ok || result.ok !== true) throw new Error('submit failed');
    return { eventId: result.eventId || eventId, gaClientId, pdfKey: result.pdfKey };
  };

  const run = async (kind: Request) => {
    setSending(true);
    setErrors({});
    try {
      const { pdfKey: key, ...sent } = await send(kind);
      if (kind === 'pdf') {
        if (!key) throw new Error('no pdf key');
        setPdfKey(key);
        trackEvent({ action: 'lead_magnet_submit', category: 'Lead Magnet', label, event_id: sent.eventId });
      } else {
        setCalled(true);
        trackLead({ source: `${PATENT_MAGNET_SOURCE}_call`, serverTracked: true, cta_source: label, ...sent });
      }
    } catch {
      setErrors({ submit: t.form.submitError });
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next = {
      ...(validIntakeName(name) ? {} : { name: t.form.nameError }),
      ...(intakePhone(contact) ? {} : { contact: t.form.contactError }),
    };
    setErrors(next);
    if (!next.name && !next.contact) void run('pdf');
  };

  const onStart = () => {
    if (started.current) return;
    started.current = true;
    trackEvent({ action: 'lead_magnet_start', category: 'Lead Magnet', label });
  };

  const input = 'mt-1.5 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 text-base text-[#0A0B0E] outline-none placeholder:text-gray-500 focus-visible:border-[#2554FF] focus-visible:ring-2 focus-visible:ring-[#2554FF]/25 aria-invalid:border-red-600';
  const button = 'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2554FF] disabled:opacity-60';
  const errorLine = (id: string, text?: string) =>
    text ? <p id={id} role="alert" className="mt-1.5 text-sm text-red-700">{text}</p> : null;

  return (
    <section
      id="patent-chek-list"
      aria-labelledby="patent-magnet-heading"
      className={article ? 'my-12 scroll-mt-24' : 'mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-8 md:py-20'}
    >
      <div className={`grid overflow-hidden rounded-3xl border border-gray-200 bg-white text-[#0A0B0E] ${article ? '' : 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]'}`}>
        <div className={`relative flex items-start gap-5 overflow-hidden bg-[#F4F5F7] px-5 pt-7 sm:px-8 sm:pt-9 ${article ? '' : 'md:block md:px-10 md:pt-12'}`}>
          <Image
            src={`/assets/magnets/nom-patent-muqova-${lang}.webp`}
            alt={t.previewAlt}
            width={640}
            height={905}
            sizes={article ? '176px' : '(max-width: 768px) 128px, 360px'}
            className={`w-32 shrink-0 rounded-t-lg shadow-[0_18px_40px_-18px_rgba(10,11,14,0.35)] ${article ? 'sm:w-44' : 'md:mx-auto md:w-full md:max-w-[340px]'} ${article ? '-mb-16 sm:-mb-20' : '-mb-10 md:-mb-24'}`}
          />
          <ul className={`grid gap-3 pb-7 text-sm leading-relaxed text-[#4B5563] sm:text-base ${article ? '' : 'md:hidden'}`}>
            {t.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>

        <div className={`p-5 sm:p-8 ${article ? '' : 'md:p-12'}`}>
          <p className="font-semibold text-[#1D4ED8]">{t.kicker}</p>
          <h2 id="patent-magnet-heading" className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
            {t.title}
          </h2>
          <p className="mt-3 max-w-prose text-base leading-relaxed text-[#4B5563]">{t.lead}</p>
          {!article && (
            <ul className="mt-5 hidden gap-2.5 text-base leading-relaxed text-[#4B5563] md:grid">
              {t.points.map((point) => (
                <li key={point} className="flex gap-3">
                  <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-[#2554FF]" />
                  {point}
                </li>
              ))}
            </ul>
          )}

          {done ? (
            <div className="mt-6 border-t border-gray-200 pt-6">
              <h3 ref={doneRef} tabIndex={-1} className="text-xl font-semibold outline-none">{t.done.title}</h3>
              <p className="mt-1.5 text-base leading-relaxed text-[#4B5563]">{t.done.text}</p>
              <a
                href={pdf('nom-patent')}
                target="_blank"
                rel="noopener"
                onClick={() => trackEvent({ action: 'lead_magnet_open', category: 'Lead Magnet', label })}
                className={`${button} mt-4 bg-[#2554FF] text-white hover:bg-[#1D4ED8]`}
              >
                <Download size={18} aria-hidden="true" />
                {t.done.download}
              </a>
              {withNaming && (
                <a href={pdf('neyming')} target="_blank" rel="noopener"
                  onClick={() => trackEvent({ action: 'lead_magnet_open', category: 'Lead Magnet', label: `${label}_naming` })}
                  className={`${button} mt-3 border border-gray-300 hover:border-[#0A0B0E] sm:ml-3`}>
                  <Download size={18} aria-hidden="true" />
                  {t.done.naming}
                </a>
              )}
              <div className="mt-7" aria-live="polite">
                {called ? (
                  <p className="text-base font-semibold">{t.done.called}</p>
                ) : (
                  <>
                    <p className="max-w-prose text-base leading-relaxed text-[#4B5563]">{t.done.callText}</p>
                    <button type="button" disabled={sending} onClick={() => void run('call')} className={`${button} mt-3 border border-gray-300 hover:border-[#0A0B0E]`}>
                      <Phone size={18} aria-hidden="true" />
                      {sending ? t.form.sending : t.done.call}
                    </button>
                  </>
                )}
                {errorLine('patent-magnet-call-error', errors.submit)}
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} onChange={onStart} noValidate className="mt-6 grid gap-4">
              <HoneypotField value={honeypot} onChange={setHoneypot} />
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  {t.form.name}
                  <input className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={100}
                    aria-invalid={!!errors.name} aria-describedby={errors.name ? 'patent-magnet-name-error' : undefined} />
                  {errorLine('patent-magnet-name-error', errors.name)}
                </label>
                <label className="block text-sm font-semibold">
                  {t.form.contact}
                  <input className={input} value={contact} onChange={(e) => setContact(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" maxLength={30}
                    placeholder={t.form.contactHint} aria-invalid={!!errors.contact} aria-describedby={errors.contact ? 'patent-magnet-contact-error' : undefined} />
                  {errorLine('patent-magnet-contact-error', errors.contact)}
                </label>
              </div>
              {errorLine('patent-magnet-submit-error', errors.submit)}
              <button type="submit" disabled={sending} className={`${button} w-full bg-[#2554FF] text-white hover:bg-[#1D4ED8] sm:w-fit`}>
                <Download size={18} aria-hidden="true" />
                {sending ? t.form.sending : t.form.submit}
              </button>
              <p className="max-w-prose text-sm leading-relaxed text-[#4B5563]">
                {t.form.note}
                {withNaming && <> <span>{t.form.naming}</span></>}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default PatentNameMagnet;
