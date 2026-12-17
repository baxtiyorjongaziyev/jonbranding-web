import { useMemo, useRef, useState } from 'react';
import type { Locale } from '@/lib/dictionaries';
import { matchOffers, offersFor, type Offer } from '@/lib/oisha-offers';
import { isValidPhone, normalizePhone } from '@/lib/lead-contact';
import { getLeadAttribution } from '@/lib/lead-attribution';
import type uz from '@/locales/uz.json';

type Step = 'idle' | 'choose' | 'offer' | 'brief' | 'payment' | 'name' | 'phone' | 'review' | 'done';
type Draft = { offer?: Offer; brief?: string; payment?: string; name?: string; phone?: string; eventId?: string };
type Copy = typeof uz.oishaWidget.sales;

export function useOishaOrder(lang: Locale, c: Copy, say: (text: string) => void) {
  const catalog = useMemo(() => offersFor(lang), [lang]);
  const [step, setStep] = useState<Step>('idle');
  const [draft, setDraft] = useState<Draft>({});
  const [choices, setChoices] = useState<Offer[]>([]);
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const actions: Record<Step, string[]> = {
    idle: [c.menu], choose: choices.map(o => o.name), offer: [c.order, c.details, c.other],
    brief: [], payment: [c.card, c.bank, c.later], name: [], phone: [],
    review: [c.confirm, c.change, c.edit], done: [c.again],
  };
  const buttons = actions[step];
  if (step !== 'idle' && step !== 'done') buttons.push(c.cancel);

  function move(next: Step, text: string, data: Draft = draft) {
    setDraft(data);
    setStep(next);
    say(text);
  }

  function choose(list: Offer[]) {
    if (list.length === 1) {
      move('offer', list[0].summary, { offer: list[0] });
    } else {
      setChoices(list.length ? list : catalog);
      move('choose', c.choose, {});
    }
  }

  async function submit(token: string, honeypot: string) {
    const { offer, name, phone, brief, payment, eventId } = draft;
    if (sending.current || !offer || !name || !phone || !brief || !payment || !eventId) return;
    sending.current = true;
    setBusy(true);
    try {
      const res = await fetch('/api/submit-form', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          ...getLeadAttribution(), fullName: name, phone, role: offer.name, lang, eventId,
          source: 'oisha_web_order', ctaSource: 'oisha_confirm', pageLocation: window.location.href,
          serviceKeys: offer.serviceKey ? [offer.serviceKey] : undefined,
          packageSummary: [offer.summary, c.method + ' — ' + payment, c.task + ' — ' + brief].join(' | ').slice(0, 900),
          turnstileToken: token, companyWebsite: honeypot,
        }),
      });
      const result = await res.json();
      if (!res.ok || result.ok !== true || result.eventId !== eventId) throw new Error('unconfirmed');
      move('done', c.done, {});
    } catch {
      say(c.error);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  function handle(text: string, confirm: boolean, token: string, honeypot: string) {
    if (sending.current) return true;
    if (/^(?:\d[ -]?){16,19}$/.test(text)) {
      say(c.clarify);
    } else if (text === c.cancel || /^(bekor|отмена|cancel|取消)$/i.test(text)) {
      move('idle', c.cancelled, {});
    } else if (text === c.edit && draft.offer) {
      move('brief', c.brief, { offer: draft.offer });
    } else if (step === 'review') {
      if (confirm && text === c.confirm && token) void submit(token, honeypot);
      else if (text === c.change) move('payment', c.payment, { ...draft, payment: undefined, eventId: undefined });
      else say(c.review);
    } else if (step === 'phone') {
      const phone = normalizePhone(text);
      if (!/^[+()0-9 .-]+$/.test(text) || !isValidPhone(phone)) say(c.invalid);
      else move('review', [draft.offer?.summary, draft.brief, c.method + ' — ' + draft.payment,
        draft.name, phone, c.review].join('\n'), { ...draft, phone, eventId: 'oisha_' + crypto.randomUUID() });
    } else if (step === 'name') {
      if (text.length < 2 || text.length > 100 || !/\p{L}/u.test(text)) say(c.name);
      else move('phone', c.phone, { ...draft, name: text });
    } else if (step === 'payment') {
      if (text.length > 80 || /\d{6}/.test(text.replace(/\s/g, ''))) say(c.payment);
      else if (draft.name && draft.phone) {
        move('review', [draft.offer?.summary, draft.brief, c.method + ' — ' + text, draft.name, draft.phone, c.review].join('\n'),
          { ...draft, payment: text, eventId: 'oisha_' + crypto.randomUUID() });
      } else move('name', c.name, { ...draft, payment: text });
    } else if (step === 'brief') {
      if (text.length < 2 || text.length > 400) say(c.clarify);
      else move('payment', c.payment, { ...draft, brief: text });
    } else if (text === c.other || text === c.menu || text === c.again) {
      choose(text === c.menu ? matchOffers(catalog, window.location.pathname.split('/').filter(Boolean).pop() || '') : []);
    } else if (/chegirma|skidka|скидк|discount|折扣/i.test(text)) {
      say(c.discount);
    } else if (step === 'offer' && (text === c.order || /buyurtma|boshlay|заказ|^ha$|^yes$|下单/i.test(text))) {
      move('brief', c.brief);
    } else if (step === 'offer' && (text === c.details || /kiradi|tarkib|входит|includ|包含/i.test(text))) {
      say(draft.offer!.details);
    } else {
      const list = matchOffers(catalog, text);
      if (list.length) choose(list);
      else if (step === 'offer') say(draft.offer!.summary + '\n' + c.question);
      else if (/\+?\d[\d ()-]{8,}/.test(text)) choose([]);
      else if (step === 'choose' || /narx|xizmat|qancha|buyurtma|цена|стоим|услуг|price|service|order|价格|服务/i.test(text)) choose([]);
      else return false;
    }
    return true;
  }
  const previews = new Map<string, string>();
  for (const item of choices) {
    if (item.id === 'website-landing') previews.set(item.name, '/images/landing1280.jpg');
    if (item.id === 'website-company') previews.set(item.name, '/images/company1280.jpg');
  }
  return { handle, buttons, busy, step, previews };
}
