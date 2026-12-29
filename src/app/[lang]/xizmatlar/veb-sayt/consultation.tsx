'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Loader2, Phone, UserRound } from 'lucide-react';
import { getLeadAttribution } from '@/lib/lead-attribution';
import { postLead } from '@/lib/lead-request';
import { isValidPhone, normalizePhone } from '@/lib/lead-contact';
import { HoneypotField } from '@/components/ui/honeypot-field';
import { generateEventId, getGaClientId, trackLead } from '@/lib/analytics';

export type Labels = {
  name: string; phone: string; consultation: string; submit: string;
  privacy: string; faq: string; error: string;
};

export function Consultation({ labels, lang, service, position, invalid, received }: {
  labels: Labels; lang: string; service: string; position: 'hero' | 'final'; invalid: string; received: string;
}) {
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'invalid' | 'error'>('idle');
  const attempt = useRef({ key: '', eventId: '' });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'busy') return;
    const form = new FormData(event.currentTarget);
    const fullName = String(form.get('fullName') ?? '').trim();
    const phone = normalizePhone(form.get('phone'));
    if (fullName.length < 2 || !isValidPhone(phone)) return setStatus('invalid');
    const key = JSON.stringify([fullName, phone, service]);
    if (attempt.current.key !== key) attempt.current = { key, eventId: generateEventId('lead') };
    const { eventId } = attempt.current;
    const source = 'website_development';
    const ctaSource = source + '_' + position;
    setStatus('busy');
    try {
      const gaClientId = getGaClientId();
      const res = await postLead('/api/submit-form', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          ...getLeadAttribution(), fullName, phone, role: service, source, lang, eventId, gaClientId,
          ctaSource, pageLocation: window.location.href, companyWebsite: trap,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.ok !== true || data.eventId !== eventId) return setStatus('error');
      setStatus('done');
      trackLead({ source, eventId, gaClientId, service, serverTracked: true, cta_source: ctaSource });
    } catch {
      setStatus(previous => previous === 'done' ? previous : 'error');
    }
  }
  const final = position === 'final';
  const field = final
    ? 'min-h-14 w-full rounded-xl border border-gray-300 bg-white pl-12 pr-4 text-base text-black placeholder:text-gray-500 focus-visible:outline-2 focus-visible:outline-[#2554FF]'
    : 'min-h-14 w-full rounded-2xl border border-white/15 bg-white/[.08] px-5 text-base text-white placeholder:text-white/75 focus-visible:outline-2 focus-visible:outline-white';
  return (
    <div className={final ? 'text-[#0A0B0E]' : 'rounded-[28px] bg-[#0A0B0E] p-5 text-white sm:p-6'}>
      {status === 'done' ? <p className="py-8 text-xl" role="status">{received}</p> : (
        <form onSubmit={submit} className="grid gap-3" aria-label={labels.consultation}>
          <HoneypotField value={trap} onChange={setTrap} />
          <div className="relative">
            {final && <UserRound aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-500" />}
            <input required name="fullName" autoComplete="name" maxLength={100} aria-label={labels.name} placeholder={labels.name} className={field} />
          </div>
          <div className="relative">
            {final && <Phone aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-500" />}
            <input required name="phone" type="tel" autoComplete="tel" aria-label={labels.phone} placeholder="+998 __ ___ __ __" maxLength={23} className={field} />
          </div>
          {status === 'invalid' || status === 'error' ? <p role="alert" className="text-sm">{status === 'invalid' ? invalid : labels.error}</p> : null}
          <button disabled={status === 'busy'} type="submit" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#2554FF] px-4 py-3 font-semibold text-white hover:bg-[#1D4ED8]">
            {labels.submit}{status === 'busy' ? <Loader2 aria-hidden className="animate-spin" /> : <ArrowRight aria-hidden size={19} />}
          </button>
          <p className={final ? 'text-center text-xs leading-relaxed text-gray-600' : 'text-center text-xs leading-relaxed text-white/75'}>{labels.privacy}</p>
        </form>
      )}
    </div>
  );
}
