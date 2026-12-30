'use client';

import { useRef, useState, type FC, type FormEvent } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { HoneypotField } from '@/components/ui/honeypot-field';
import { intakePhone, validIntakeName } from '@/lib/intake-validation';
import { getLeadAttribution } from '@/lib/lead-attribution';
import { postLead } from '@/lib/lead-request';
import { generateEventId, getGaClientId, trackLead } from '@/lib/analytics';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';

const Turnstile = dynamic(() => import('@marsidev/react-turnstile').then((m) => m.Turnstile), { ssr: false });
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const source = 'homepage_consultation';

export type InquiryLabels = typeof import('@/locales/uz.json')['homeInquiry'];
type Props = { copy: InquiryLabels; lang: Locale; onOpen: () => void };
type Issue = 'name' | 'phone' | 'consent' | 'submit';
const HomeInquiry: FC<Props> = ({ copy, lang, onOpen }) => {
  const [issue, setIssue] = useState<Issue>();
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [honeypot, setHoneypot] = useState('');
  const [started, setStarted] = useState(false);
  const [token, setToken] = useState('');
  const [challenge, setChallenge] = useState(0);
  const busy = useRef(false);
  const retryId = useRef<string | undefined>(undefined);
  const success = useRef<HTMLDivElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const fullName = String(fields.get('name') ?? '').trim();
    const phone = intakePhone(fields.get('phone'));
    const service = String(fields.get('need') ?? '').trim();
    const invalid = (field: Issue) => {
      setIssue(field);
      const control = form.elements.namedItem(field);
      if (control instanceof HTMLElement) control.focus();
    };
    if (!validIntakeName(fullName)) return invalid('name');
    if (!phone || (phone.startsWith('+998') && phone.length !== 13)) return invalid('phone');
    if (!fields.has('consent')) return invalid('consent');
    if (siteKey && !token) {
      setStarted(true);
      return invalid('submit');
    }

    busy.current = true;
    setIssue(undefined);
    setStatus('sending');
    const eventId = retryId.current ?? generateEventId('lead');
    retryId.current = eventId;
    const gaClientId = getGaClientId();
    let result;
    try {
      const response = await postLead('/api/submit-form', {
        method: 'POST',
        signal: AbortSignal.timeout(20000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...getLeadAttribution(),
          fullName, phone, lang, eventId, gaClientId, source,
          ctaSource: 'homepage_inline', section: 'homepage_inline',
          packageSummary: service || undefined,
          pageLocation: window.location.origin + window.location.pathname,
          companyWebsite: honeypot, turnstileToken: token || undefined,
        }),
      });
      result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error('Submission failed');
    } catch {
      busy.current = false;
      setStatus('idle');
      setIssue('submit');
      setToken('');
      setChallenge((n) => n + 1);
      return;
    }
    form.reset();
    setStatus('done');
    requestAnimationFrame(() => success.current?.focus());
    trackLead({
      source, eventId: result.eventId || eventId, gaClientId,
      serverTracked: true, form_name: source, cta_source: 'homepage_inline',
    });
  }

  if (status === 'done') {
    return (
      <div className="inquiry-result" ref={success} tabIndex={-1} role="status">
        <Check aria-hidden="true" /> {copy.success}
      </div>
    );
  }
  const error = issue && ({ name: copy.nameError, phone: copy.phoneError, consent: copy.consentError, submit: copy.error })[issue];
  const sending = status === 'sending';
  return (
    <form
      className="home-inquiry" id="home-inquiry" noValidate method="post"
      onSubmit={submit} onFocus={() => setStarted(true)}
      onChange={() => { retryId.current = undefined; setIssue(undefined); }}
      aria-busy={sending} aria-labelledby="inquiry-title"
    >
      <HoneypotField value={honeypot} onChange={setHoneypot} />
      <fieldset disabled={sending}>
        <label>
          {copy.name}
          <input name="name" autoComplete="name" required maxLength={100} aria-invalid={issue === 'name'} aria-describedby={issue === 'name' ? 'inquiry-error' : undefined} />
        </label>
        <label>
          {copy.phone}
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={32} placeholder="+998" aria-invalid={issue === 'phone'} aria-describedby={issue === 'phone' ? 'inquiry-error' : undefined} />
        </label>
        <label>
          {copy.need}
          <input name="need" maxLength={250} placeholder={copy.optional} />
        </label>
        <div className="inquiry-consent">
          <label>
            <input name="consent" type="checkbox" required aria-invalid={issue === 'consent'} aria-describedby={issue === 'consent' ? 'inquiry-error' : undefined} />
            {copy.consent}
          </label>
          <Link href={getLocalizedPath(lang, '/privacy')} prefetch={false} target="_blank" rel="noopener noreferrer">{copy.privacy}</Link>
        </div>
        {siteKey && started && (
          <Turnstile
            key={challenge} siteKey={siteKey} options={{ size: 'flexible', theme: 'dark' }}
            onSuccess={setToken} onExpire={() => setToken('')} onError={() => setIssue('submit')}
          />
        )}
        {error && <div id="inquiry-error" role="alert">{error}</div>}
        <button type="submit" className="home-contact" disabled={sending || Boolean(siteKey && started && !token && !issue)}>
          {sending ? copy.pending : copy.send} <ArrowUpRight size={18} aria-hidden="true" />
        </button>
        {issue === 'submit' && <button type="button" onClick={onOpen}>{copy.other}</button>}
      </fieldset>
    </form>
  );
};

export default HomeInquiry;
