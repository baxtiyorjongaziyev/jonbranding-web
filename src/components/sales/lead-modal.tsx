'use client';

import { getLeadAttribution } from '@/lib/lead-attribution';
import { postLead } from '@/lib/lead-request';
import { useState, useRef, useEffect, type RefObject } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Check, Send, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EnquiryError } from './enquiry-error';
import { HoneypotField } from '@/components/ui/honeypot-field';
import { generateEventId, getGaClientId, trackContactClick, trackEvent, trackLead } from '@/lib/analytics';
import { useSiteContacts } from '@/components/site-contact-context';
import { isValidPhone, normalizePhone } from '@/lib/lead-contact';
import { getSalesContent } from '@/lib/sales-content';
import { caseCategoryLabel } from '@/lib/case-naming';
import { useSalesFlow } from '@/components/website-text';

type LeadModalProps = {
  open: boolean;
  onClose: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
  presetService?: string;
  /** Project-specific enquiry with fixed scope, separate from a pre-priced package. */
  projectScope?: { title: string; serviceKeys: string[]; audit?: 'logo' | 'naming' | 'packaging' };
  /** Analitikada arizani qaysi sahifa keltirganini ajratish uchun. */
  source?: string;
  /** Xizmatlar ro'yxati va CRM yozuvi shu tilda bo'ladi. */
  lang?: string;
  intent?: 'consultation' | 'project';
};

function isArtworkLink(value: string) {
  if (!/^https:\/\/[^/\\\s][^\\\s]*$/i.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}

export type ServiceOption = {
  id: string;
  label: string;
  value: string;
};

function serviceOptions(
  lang: string,
  labels: ReturnType<typeof useSalesFlow>['enquiryOptions'],
  preset: string,
) {
  const content = getSalesContent(lang);
  const services = content.serviceGroups.flatMap(group => group.items);
  const keys = ['naming', 'logo', 'patent', 'packaging', 'consultation'] as const;
  const options: ServiceOption[] = keys.map(id => {
    const label = labels[id];
    const value = id === 'consultation' ? content.ui.notSure : label;
    const category = id === 'logo' ? 'logo-design' : id;
    const names = [id, label, value, services.find(item => item.id === id)?.name, caseCategoryLabel(category, lang)];
    // Keep the specific wording the customer chose, including a full catalogue name.
    return { id, label, value: names.some(n => n?.toLowerCase() === preset.toLowerCase()) ? preset : value };
  });
  if (!options.some(opt => opt.value === preset)) {
    options.unshift({ id: 'preset', label: preset, value: preset });
  }
  return options;
}

export default function LeadModal({
  open,
  onClose,
  returnFocusRef,
  presetService: requestedService,
  projectScope,
  source = 'narxlar',
  lang = 'uz',
  intent = 'project',
}: LeadModalProps) {
  const contacts = useSiteContacts();
  const content = getSalesContent(lang);
  const presetService = requestedService?.trim() || content.ui.notSure;
  const t = content.ui.modal;
  const flow = useSalesFlow(lang);
  const audit = projectScope?.audit;
  const offer = audit && flow.freeOffers[audit];
  const consultation = !offer && intent === 'consultation';
  const title = offer?.label ?? (consultation ? flow.consultation : t.title);
  const description = offer?.formIntro ?? (consultation ? flow.consultationDesc : flow.projectDesc);

  const options = serviceOptions(lang, flow.enquiryOptions, presetService);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([presetService]);
  const [phoneErr, setPhoneErr] = useState('');
  const [auditInput, setAuditInput] = useState('');
  const [auditErr, setAuditErr] = useState('');
  const auditRef = useRef<HTMLInputElement>(null);
  const [submitErr, setSubmitErr] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const pending = useRef<AbortController | null>(null);
  const retryId = useRef<string | undefined>(undefined);
  const opener = useRef<HTMLElement | null>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // A late response from another enquiry must not affect this dialog.
    pending.current = null;
    if (open) {
      setName('');
      setPhone('');
      setSelectedServices([presetService]);
      retryId.current = undefined;
      setPhoneErr('');
      setAuditInput('');
      setAuditErr('');
      setSubmitErr('');
      setSending(false);
      setDone(false);
      trackEvent({ action: 'modal_open', category: 'Lead Form', label: source, source: `${source}_modal` });
    }
  }, [open, presetService, source, audit]);

  const toggleOption = (opt: ServiceOption) => {
    setSelectedServices(prev => {
      if (prev.includes(opt.value)) return prev.filter(value => value !== opt.value);
      if (opt.id === 'consultation') return [opt.value];
      const advice = options.find(item => item.id === 'consultation')?.value;
      return [...prev.filter(value => value !== advice), opt.value];
    });
  };

  const selectedPackage = content.packages.find(pkg => presetService === pkg.name + ' ' + t.packageSuffix);
  const finalServiceString = projectScope ? projectScope.title : selectedPackage
    ? [presetService, ...selectedPackage.features].join(', ')
    :
    selectedServices.length > 0 ? selectedServices.join(', ') : content.ui.notSure;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending.current || done) return;
    // Keep the submitted name/link out of the analytics service label and Telegram draft.
    const material = auditInput.trim();
    const packageSummary = offer && material ? `${finalServiceString}\n${material}` : finalServiceString;
    const invalidMaterial = audit === 'naming' ? !material : !!material && !isArtworkLink(material);
    if (offer && (invalidMaterial || packageSummary.length > 500)) {
      const limit = 500 - finalServiceString.length - 1;
      setAuditErr(material.length > limit
        ? flow.freeOffers.tooLong.replace('{limit}', String(limit))
        : offer.invalid);
      auditRef.current?.focus();
      return;
    }
    if (!isValidPhone(phone)) {
      setPhoneErr(t.phoneError);
      phoneRef.current?.focus();
      return;
    }
    setPhoneErr('');
    setSubmitErr('');
    const controller = new AbortController();
    pending.current = controller;
    setSending(true);

    const normalizedPhone = normalizePhone(phone);
    const eventId = retryId.current ?? generateEventId('lead');
    retryId.current = eventId;
    const gaClientId = getGaClientId();
    const pageLocation = typeof window !== 'undefined' ? window.location.href : undefined;

    trackEvent({
      action: 'lead_form_submitted',
      category: 'Lead Form',
      label: source,
      event_id: eventId,
      form_name: `${source}_page`,
      cta_source: `${source}_modal`,
      page_location: pageLocation,
    });

    let result: { ok?: boolean; eventId?: string; error?: string } = {};
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const res = await postLead('/api/submit-form', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...getLeadAttribution(),
          fullName: name || 'Mijoz',
          phone: normalizedPhone,
          role: consultation ? `${flow.consultation} — ${finalServiceString}` : finalServiceString,
          ...(projectScope && { serviceKeys: projectScope.serviceKeys, packageSummary }),
          ...(audit && { offerType: `free_${audit}_audit` }),
          source: `${source}_modal`,
          lang,
          eventId,
          gaClientId,
          pageLocation,
          ctaSource: `${source}_modal`,
          companyWebsite: honeypot,
        }),
      });
      result = await res.json().catch(() => ({}));
      if (!res.ok || result.ok !== true) throw new Error('Lead not accepted');
    } catch {
      if (pending.current === controller) {
        pending.current = null;
        setSubmitErr(t.submitError);
        setSending(false);
      }
      return;
    } finally {
      window.clearTimeout(timeout);
    }

    trackLead({
      source: `${source}_modal`,
      eventId: result.eventId || eventId,
      serverTracked: true,
      gaClientId,
      service: finalServiceString,
      form_name: `${source}_page`,
      cta_source: `${source}_modal`,
    });
    if (pending.current === controller) {
      pending.current = null;
      setSending(false);
      setDone(true);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0A0B0E]/60 backdrop-blur-sm" />
        <Dialog.Content
          data-mobile-overlay="true"
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-1rem)] flex-col overflow-clip rounded-t-2xl bg-white text-[#0A0B0E] shadow-2xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[calc(100%-2rem)] sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
          onOpenAutoFocus={event => {
            event.preventDefault();
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            (auditRef.current ?? phoneRef.current)?.focus();
          }}
          onCloseAutoFocus={event => {
            const button = returnFocusRef?.current ?? opener.current;
            if (button?.isConnected && button !== document.body) {
              event.preventDefault();
              button.focus({ preventScroll: true });
            }
          }}
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-neutral-200 py-2 pl-4 pr-2 sm:pl-6 sm:pr-4">
            <Dialog.Title className="min-w-0 text-xl font-semibold leading-tight tracking-tight">
              {done ? t.titleDone : title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button type="button" aria-label={t.close} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-neutral-100">
                <X className="size-5" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {done ? (
            // Ariza yuborilgandan keyin darhol qilinadigan qadam: kutishni xohlamagan
            // mijoz Telegram'da yozadi (konversiya auditi, K-7).
            <div className="flex min-h-0 flex-col gap-3 overflow-y-auto p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
              <Dialog.Description className="text-base text-neutral-600">
                {offer?.done ?? flow.done}
              </Dialog.Description>
              <a
                href={offer ? `${contacts.telegramContactUrl}?text=${encodeURIComponent(offer.telegramDraft)}` : contacts.telegramContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContactClick('telegram', `${source}_lead_done`)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2554FF] hover:bg-[#1D4ED8] text-white font-semibold py-4 text-sm transition-colors"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {offer?.telegramCta ?? flow.doneTelegram}
              </a>
              <button onClick={onClose} className="flex w-full items-center justify-center rounded-full border border-neutral-200 text-black font-semibold py-4 text-sm hover:bg-neutral-50 transition-colors">{t.close}</button>
            </div>
          ) : (
            <form
              method="post"
              onSubmit={handleSubmit}
              onChangeCapture={() => { retryId.current = undefined; setSubmitErr(''); }}
              noValidate
              aria-busy={sending}
              className="flex min-h-0 flex-col"
            >
              <div data-enquiry-fields="" data-lenis-prevent="" className="min-h-0 space-y-3 overflow-y-auto overscroll-contain scroll-py-4 px-4 py-3 sm:px-6 sm:py-4">
                <Dialog.Description className="text-sm leading-snug text-neutral-600">{description}</Dialog.Description>
                <HoneypotField value={honeypot} onChange={setHoneypot} />
                {offer && (
                  <div className="flex flex-col gap-1">
                    <label htmlFor="audit-material" className="text-sm font-medium text-neutral-700">{offer.field}</label>
                    <input
                      ref={auditRef}
                      id="audit-material"
                      type={audit === 'naming' ? 'text' : 'url'}
                      required={audit === 'naming'}
                      autoComplete="off"
                      spellCheck={false}
                      disabled={sending}
                      value={auditInput}
                      onChange={(e) => { setAuditInput(e.target.value); setAuditErr(''); }}
                      placeholder={offer.placeholder}
                      aria-invalid={!!auditErr}
                      aria-describedby={auditErr ? 'audit-error' : undefined}
                      className="min-h-11 w-full min-w-0 rounded-md border border-neutral-400 px-2.5 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-[#2554FF] aria-invalid:border-red-600 md:text-sm"
                    />
                    {auditErr && <span id="audit-error" role="alert" className="text-xs text-red-600">{auditErr}</span>}
                  </div>
                )}
                <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="tariflar-name" className="text-sm font-medium text-neutral-700">{t.name}</label>
                    <input
                      id="tariflar-name"
                      autoComplete="name"
                      disabled={sending}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="min-h-11 w-full min-w-0 rounded-md border border-neutral-400 px-2.5 py-2 text-base md:text-sm outline-none focus-visible:ring-2 focus-visible:ring-black"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="tariflar-phone" className="text-sm font-medium text-neutral-700">{t.phone}</label>
                    <input
                      id="tariflar-phone"
                      ref={phoneRef}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      aria-describedby={phoneErr ? 'tariflar-phone-error' : undefined}
                      required
                      disabled={sending}
                      value={phone}
                      onChange={(e) => { setPhone(e.target.value); setPhoneErr(''); }}
                      placeholder={t.phonePlaceholder}
                      aria-invalid={Boolean(phoneErr)}
                      className="min-h-11 w-full min-w-0 rounded-md border border-neutral-400 px-2.5 py-2 text-base md:text-sm outline-none focus-visible:ring-2 focus-visible:ring-black"
                      style={{ borderColor: phoneErr ? '#dc2626' : undefined }}
                    />
                    {phoneErr && <span id="tariflar-phone-error" role="alert" className="text-xs text-red-600">{phoneErr}</span>}
                  </div>
                </div>

                {offer ? null : projectScope ? <p className="border-y border-neutral-200 py-3 font-semibold">
                  {projectScope.title}
                </p> : selectedPackage ? <section className="border-y border-neutral-200 py-3">
                  <p className="font-semibold">{selectedPackage.name} · {selectedPackage.price} {content.ui.currency}</p>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-700">{selectedPackage.features.join(' · ')}</p>
                  <p className="mt-2 text-xs">{content.ui.services.note}</p>
                </section> : (
                  <fieldset className="min-w-0" aria-describedby="tariflar-hint" disabled={sending}>
                    <legend className="text-sm font-semibold text-neutral-900">{t.servicesLabel}</legend>
                    <p id="tariflar-hint" className="mb-2 text-xs text-neutral-600">{t.multiSelectHint}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {options.map(opt => {
                        const checked = selectedServices.includes(opt.value);
                        const custom = opt.id === 'preset';
                        return (
                          <label
                            key={opt.id}
                            className={cn(
                              'flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-2.5 py-2 text-sm font-medium has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#2554FF]',
                              (custom || opt.id === 'consultation') && 'col-span-2',
                              checked ? 'border-[#0A0B0E] bg-[#0A0B0E] text-white' : 'border-neutral-200 text-neutral-800 hover:border-neutral-500'
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleOption(opt)}
                              className="sr-only"
                            />
                            <span
                              aria-hidden="true"
                              className={cn(
                                'grid size-4 shrink-0 place-items-center rounded border bg-white',
                                checked ? 'border-white text-black' : 'border-neutral-500'
                              )}
                            >
                              {checked && <Check className="size-3 stroke-[3]" />}
                            </span>
                            <span className="min-w-0 [overflow-wrap:anywhere]">
                              {custom && checked ? `${t.selectedPrefix}: ${opt.label}` : opt.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
                <input
                  type="hidden"
                  id="tariflar-service"
                  aria-label={t.service}
                  value={finalServiceString}
                  readOnly
                />
                <p className="text-xs leading-relaxed text-neutral-600">{flow.privacy}</p>
              </div>
              <div className="shrink-0 border-t border-neutral-200 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:px-6">
                {submitErr && <EnquiryError message={submitErr} source={`${source}_modal_error`} />}
                <button
                  type="submit"
                  disabled={sending}
                  aria-busy={sending}
                  className="flex min-h-12 w-full items-center justify-center rounded-md bg-[#2554FF] px-3 py-2 text-center text-base font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  {sending ? t.sending : offer ? flow.freeOffers.submit : flow.submit}
                </button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
