'use client';

import BookLesson from '@/components/sales/book-lesson';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type FC } from 'react';
import { BookOpen, Calculator, Check, ChevronDown, Copy, Package as PackageIcon, Search, ShieldAlert } from 'lucide-react';
import type { SalesContent, Service, ServiceId } from '@/lib/sales-content';
import type { Locale } from '@/lib/dictionaries';
import type uz from '@/locales/uz.json';
import { productBookQuote, priceNumber } from '@/lib/sales-content/quote';
import { VALID_PROMO_CODES } from '@/lib/pricing';
import { cn } from '@/lib/utils';

export type ProductBookLabels = typeof uz.productBook;
type Props = { content: SalesContent; lang: Locale; labels: ProductBookLabels };
type Tab = 'services' | 'packages' | 'calc' | 'process' | 'faq';

const toNumber = priceNumber;
const fmt = (n: number) => Math.round(n).toLocaleString('ru-RU').replace(/\u00a0|,/g, ' ');

const examples: Partial<Record<ServiceId, { image: string; caption: keyof ProductBookLabels['examples'] }>> = {
  logo: { image: '/images/book-lessons/sign.webp', caption: 'logo' },
  'visual-identity': { image: '/images/cms/diletta-cards.webp', caption: 'identity' },
  brandbook: { image: '/images/cms/brandbook-guide.webp', caption: 'guide' },
};

const ServiceCard: FC<{ service: Service; group: string; currency: string; labels: ProductBookLabels }> = ({ service, group, currency, labels }) => {
  const example = examples[service.id];
  const [open, setOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyAttempt = useRef(0);
  useEffect(() => () => {
    copyAttempt.current += 1;
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);
  const pitch = `${service.name} — ${service.price} ${currency}${service.duration ? `, ${service.duration}` : ''}. ${service.benefit}`;

  const copy = async () => {
    const attempt = ++copyAttempt.current;
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setCopyState('idle');
    try {
      await navigator.clipboard.writeText(pitch);
      if (attempt !== copyAttempt.current) return;
      setCopyState('copied');
      resetTimer.current = setTimeout(() => { setCopyState('idle'); }, 1500);
    } catch {
      if (attempt === copyAttempt.current) setCopyState('error');
    }
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full items-center gap-4 p-5 text-left"
      >
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{group}</p>
          <h3 className="mt-1 text-lg font-semibold text-[#0A0B0E]">{service.name}</h3>
        </div>
        <div className="text-right">
          <p className="font-semibold tabular-nums text-[#0A0B0E]">{service.price} <span className="text-sm font-normal text-slate-500">{currency}</span></p>
          {service.duration ? <p className="text-sm text-slate-500">{service.duration}</p> : null}
        </div>
        <ChevronDown className={cn('h-5 w-5 shrink-0 text-slate-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open ? (
        <div className="grid gap-5 border-t border-slate-200 p-5 md:grid-cols-2">
          <div className="space-y-4">
            {example && (
              <figure>
                <Image unoptimized src={example.image} alt="" width={640} height={360} className="aspect-video w-full rounded-xl object-cover" />
                <figcaption className="mt-2 text-sm text-slate-600">{labels.examples[example.caption]}</figcaption>
              </figure>
            )}
            <p className="text-slate-700">{service.lead}</p>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2554FF]">{labels.benefit}</p>
              <p className="mt-1 text-slate-800">{service.benefit}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2554FF]">{labels.audience}</p>
              <p className="mt-1 text-slate-800">{service.audience}</p>
            </div>
            {service.note ? <p className="rounded-xl bg-blue-50 p-3 text-sm text-[#0A0B0E]">{service.note}</p> : null}
            {service.addon ? (
              <p className="text-sm text-slate-700">{service.addon.label}: <b className="tabular-nums">{service.addon.price}</b></p>
            ) : null}
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2554FF]">{labels.deliverables}</p>
              <ul className="mt-2 space-y-1.5">
                {service.deliverables.map((d) => (
                  <li key={d} className="flex gap-2 text-sm text-slate-800"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2554FF]" />{d}</li>
                ))}
              </ul>
            </div>
            {service.proof ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2554FF]">{service.proof.label}</p>
                <p className="mt-1 text-sm text-slate-700">{service.proof.items.join(', ')}</p>
              </div>
            ) : null}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{labels.pitch}</p>
              <p className="mt-1 text-sm text-slate-800">{pitch}</p>
              <button type="button" onClick={copy} className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#2554FF] hover:text-[#1D4ED8]">
                {copyState === 'copied' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copyState === 'copied' ? labels.copied : labels.copy}
              </button>
              <p role="status" aria-live="polite" className="text-sm text-[#0A0B0E]">
                {copyState === 'error' ? labels.copyError : copyState === 'copied' ? labels.copied : ''}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
};

const ProductBookClient: FC<Props> = ({ content, lang, labels }) => {
  const [tab, setTab] = useState<Tab>('services');
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string>('all');
  const [qty, setQty] = useState<Partial<Record<ServiceId, number>>>({});
  const [extraClasses, setExtraClasses] = useState(0);
  const [prepay, setPrepay] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [selectedPackageId, setSelectedPackageId] = useState<import('@/lib/sales-content').Package['id'] | null>(null);
  const promo = VALID_PROMO_CODES.includes(promoCode.trim().toUpperCase());

  const tabs = [
    { id: 'services', label: labels.services },
    { id: 'packages', label: labels.packages },
    { id: 'calc', label: labels.calc },
    { id: 'process', label: labels.process },
    { id: 'faq', label: labels.faq },
  ] satisfies { id: Tab; label: string }[];
  const currency = content.ui.currency;
  const services = useMemo(
    () => content.serviceGroups.flatMap((g) => g.items.map((s) => ({ ...s, group: g.title }))),
    [content]
  );
  const byId = useMemo(() => new Map(services.map((s) => [s.id, s])), [services]);

  const filtered = services.filter((s) => {
    if (group !== 'all' && s.group !== group) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [s.name, s.lead, s.benefit, s.audience, ...s.deliverables].join(' ').toLowerCase().includes(q);
  });

  const addonPrice = toNumber(byId.get('trademark-search')?.addon?.price ?? '0');
  const quote = productBookQuote(services, content.packages, qty, extraClasses, selectedPackageId);
  const { subtotal, base, appliedPackage: bestPackage } = quote;
  const amount = (n: number) => `${quote.estimate ? labels.estimate + ' ' : ''}${fmt(n)}`;
  const step1 = base * 0.9;
  const step2 = prepay ? step1 * 0.9 : step1;
  const step3 = promo ? step2 * 0.9 : step2;

  const setService = (id: ServiceId, n: number) => setQty((prev) => ({ ...prev, [id]: Math.max(0, n) }));
  const applyPackage = (id: import('@/lib/sales-content').Package['id']) => {
    const selected = content.packages.find(p => p.id === id);
    if (!selected) return;
    setSelectedPackageId(id);
    setQty({ ...selected.services });
    setExtraClasses(0);
    setTab('calc');
  };

  return (
    <main className="min-h-screen bg-white text-[#0A0B0E]">
      <section className="border-b border-[#E5E7EB]">
        <div className="mx-auto max-w-6xl px-4 pb-2 pt-24 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#2554FF]">
            <BookOpen className="h-4 w-4" /> {labels.internal}
          </p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl">
            {labels.heading} <em className="font-serif font-normal">{labels.headingAccent}</em>
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-[#4B5563]">
            {labels.intro}{' '}
            <Link href={`/${lang}/sotuv-texnikalari`} className="font-semibold text-[#2554FF] underline-offset-4 hover:underline">{labels.salesTechniques}</Link>
          </p>
          <a href="#product-book-navigation" className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#2554FF] underline underline-offset-4">{labels.skipLesson}</a>
          <BookLesson lesson="savod" copy={labels.lesson} lang={lang} />
        </div>
      </section>

      <nav id="product-book-navigation" className="scroll-mt-20 sticky top-16 z-30 border-b border-[#E5E7EB] bg-white/95 backdrop-blur" aria-label={labels.sections}>
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8" role="tablist">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              role="tab"
              id={`product-book-tab-${id}`}
              aria-controls={`product-book-panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              aria-selected={tab === id}
              onClick={() => { setTab(id); }}
              onKeyDown={(event) => {
                const index = tabs.findIndex(item => item.id === id);
                const next = event.key === 'Home' ? tabs.at(0)
                  : event.key === 'End' ? tabs.at(-1)
                    : event.key === 'ArrowRight' ? tabs.at((index + 1) % tabs.length)
                      : event.key === 'ArrowLeft' ? tabs.at((index - 1 + tabs.length) % tabs.length) : undefined;
                if (!next) return;
                event.preventDefault();
                setTab(next.id);
                document.getElementById(`product-book-tab-${next.id}`)?.focus();
              }}
              className={cn(
                'min-h-[44px] whitespace-nowrap rounded-full border px-4 text-sm font-medium',
                tab === id ? 'border-[#0A0B0E] bg-[#0A0B0E] text-white' : 'border-[#E5E7EB] hover:border-[#2554FF]/40 hover:text-[#2554FF]'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {tab === 'services' ? (
          <section role="tabpanel" id="product-book-panel-services" aria-labelledby="product-book-tab-services">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row">
              <label className="relative flex-1">
                <span className="sr-only">{labels.search}</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={labels.searchPlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-[#E5E7EB] pl-9 pr-3 outline-none focus:border-[#2554FF]"
                />
              </label>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                aria-label={labels.group}
                className="min-h-[44px] rounded-xl border border-[#E5E7EB] px-3"
              >
                <option value="all">{labels.allGroups}</option>
                {content.serviceGroups.map((g) => <option key={g.title} value={g.title}>{g.title}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              {filtered.map((s) => <ServiceCard key={s.id} service={s} group={s.group} currency={currency} labels={labels} />)}
              {filtered.length === 0 ? <p className="text-[#4B5563]">{labels.empty}</p> : null}
            </div>
          </section>
        ) : null}

        {tab === 'packages' ? (
          <section role="tabpanel" id="product-book-panel-packages" aria-labelledby="product-book-tab-packages" className="grid gap-4 md:grid-cols-3">
            {content.packages.map((p) => (
              <article key={p.name} className={cn('flex flex-col rounded-2xl border p-6', p.featured ? 'border-[#2554FF]' : 'border-[#E5E7EB]')}>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">{p.name}</h3>
                  {p.badge ? <span className="rounded-full bg-[#2554FF] px-3 py-1 text-xs font-semibold text-white">{p.badge}</span> : null}
                </div>
                <p className="mt-3 text-3xl font-bold tabular-nums">{p.price} <span className="text-base font-normal text-[#4B5563]">{currency}</span></p>
                <p className="mt-1 text-sm text-[#4B5563]">{labels.separate}: <s className="tabular-nums">{p.separate}</s> · {labels.saving}: <b className="tabular-nums text-[#0A0B0E]">{p.saving}</b></p>
                <p className="mt-4 text-sm text-slate-700">{p.audience}</p>
                <ul className="mt-4 flex-1 space-y-1.5">
                  {p.features.map((f) => <li key={f} className="flex gap-2 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2554FF]" />{f}</li>)}
                </ul>
                <p className="mt-4 text-sm text-[#4B5563]">{labels.duration}: {p.duration}</p>
                <button type="button" onClick={() => { applyPackage(p.id); }} className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0A0B0E] px-4 font-semibold text-white hover:bg-[#2554FF]">
                  <Calculator className="h-4 w-4" /> {labels.calculate}
                </button>
              </article>
            ))}
            <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 md:col-span-3">
              {labels.durationNote}
            </p>
          </section>
        ) : null}

        {tab === 'calc' ? (
          <section role="tabpanel" id="product-book-panel-calc" aria-labelledby="product-book-tab-calc" className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="space-y-2">
              {services.map((s) => {
                const n = qty[s.id] ?? 0;
                return (
                  <div key={s.id} className={cn('flex items-center gap-3 rounded-xl border p-3', n > 0 ? 'border-[#2554FF] bg-blue-50/40' : 'border-[#E5E7EB]')}>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{s.name}</p>
                      <p className="text-sm tabular-nums text-[#4B5563]">{s.price} {currency}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" aria-label={`${s.name} ${labels.decrease}`} onClick={() => { setService(s.id, n - 1); }} className="h-11 w-11 rounded-lg border border-[#E5E7EB] text-lg">−</button>
                      <span className="w-6 text-center tabular-nums">{n}</span>
                      <button type="button" aria-label={`${s.name} ${labels.increase}`} onClick={() => { setService(s.id, n + 1); }} className="h-11 w-11 rounded-lg border border-[#E5E7EB] text-lg">+</button>
                    </div>
                  </div>
                );
              })}
              {qty['trademark-search'] ? (
                <div className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] p-3">
                  <p className="flex-1 text-sm">{labels.extraClasses} ({labels.each} {fmt(addonPrice)} {currency})</p>
                  <input type="number" min={0} step={1} value={extraClasses} onChange={(e) => { setExtraClasses(Math.max(0, Math.floor(Number(e.target.value)))); }} aria-label={labels.extraClasses} className="h-11 w-20 rounded-lg border border-[#E5E7EB] px-2 tabular-nums" />
                </div>
              ) : null}
            </div>

            <aside className="h-fit rounded-2xl bg-[#0A0B0E] p-6 text-white lg:sticky lg:top-36">
              <p className="text-sm text-slate-400">{labels.subtotal}</p>
              <p className="text-3xl font-bold tabular-nums">{amount(subtotal)} {currency}</p>
              {bestPackage && toNumber(bestPackage.price) < subtotal ? (
                <p className="mt-3 rounded-xl bg-[#2554FF] p-3 text-sm">
                  <PackageIcon className="mr-1 inline h-4 w-4" /> {bestPackage.name}: <b className="tabular-nums">{bestPackage.price} {currency}</b>{quote.extras > 0 ? <> + {amount(quote.extras)} {currency}</> : null}. {labels.packageSuggestion}
                </p>
              ) : null}
              <div className="mt-6 space-y-3 border-t border-white/10 pt-4 text-sm">
                <p className="font-semibold">{labels.cascade}</p>
                <div className="flex justify-between"><span>{labels.exception}</span><span className="tabular-nums">{amount(step1)}</span></div>
                <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2">
                  <span><input type="checkbox" checked={prepay} onChange={(e) => { setPrepay(e.target.checked); }} className="mr-2" />{labels.prepay}</span>
                  <span className="tabular-nums">{amount(step2)}</span>
                </label>
                <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2">
                  <span>{labels.promo}<input value={promoCode} onChange={(e) => { setPromoCode(e.target.value); }} aria-label={labels.promoCode} placeholder={labels.promoCode} className="mt-2 min-h-[44px] w-full rounded-lg border border-white/30 bg-transparent px-2" />{promoCode && !promo ? <span role="status">{labels.invalidPromo}</span> : null}</span>
                  <span className="tabular-nums">{amount(step3)}</span>
                </label>
              </div>
              <div className="mt-4 border-t border-white/10 pt-4">
                <p className="text-sm text-slate-400">{labels.total}</p>
                <p className="text-4xl font-bold tabular-nums">{amount(step3)} <span className="text-base font-normal">{currency}</span></p>
                {!prepay ? <p className="mt-2 text-sm text-slate-300">{labels.installments.replace('{amount}', amount(step3 / 2))}</p> : null}
                <p className="mt-3 text-xs text-slate-400">{labels.arboun.replace('{fee}', content.arbounFee)}</p>
              </div>
              <button type="button" onClick={() => { setQty({}); setExtraClasses(0); setPrepay(false); setPromoCode(''); setSelectedPackageId(null); }} className="mt-5 min-h-[44px] w-full rounded-xl border border-white/20 text-sm hover:bg-white/10">{labels.clear}</button>
            </aside>
          </section>
        ) : null}

        {tab === 'process' ? (
          <section role="tabpanel" id="product-book-panel-process" aria-labelledby="product-book-tab-process" className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold">{labels.workflow}</h2>
              <ol className="mt-5 space-y-4">
                {content.processSteps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2554FF] text-sm font-bold text-white">{i + 1}</span>
                    <div><p className="font-semibold">{s.title}</p><p className="text-[#4B5563]">{s.desc}</p></div>
                  </li>
                ))}
              </ol>
              <h2 className="mt-10 text-2xl font-bold">{labels.factors}</h2>
              <ul className="mt-4 list-disc space-y-1 pl-5 text-slate-700">{content.priceFactors.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
            <div>
              <h2 className="text-2xl font-bold">{labels.guarantees}</h2>
              <ul className="mt-5 space-y-2">
                {content.guarantees.map((g) => <li key={g} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-[#2554FF]" />{g}</li>)}
              </ul>
              <div className="mt-8 rounded-2xl border border-[#2554FF] bg-blue-50 p-5 text-[#0A0B0E]">
                <p className="flex items-center gap-2 font-semibold"><ShieldAlert className="h-5 w-5" /> {labels.redZone}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                  <li>{labels.noRefund}</li>
                  <li>{labels.noPatentTimeline}</li>
                  <li>{labels.noExtraDiscount}</li>
                </ul>
              </div>
              <h2 className="mt-10 text-2xl font-bold">{labels.painHeading}</h2>
              <div className="mt-4 space-y-3">
                {content.jobs.map((j) => (
                  <div key={j.pain} className="grid gap-2 rounded-xl border border-[#E5E7EB] p-4 sm:grid-cols-2">
                    <p className="text-sm text-[#4B5563]">{labels.now}: {j.pain}</p>
                    <p className="text-sm font-medium">{labels.withUs}: {j.gain}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {tab === 'faq' ? (
          <section role="tabpanel" id="product-book-panel-faq" aria-labelledby="product-book-tab-faq" className="mx-auto max-w-3xl space-y-3">
            {content.faqs.map((f) => (
              <details key={f.q} className="group rounded-xl border border-[#E5E7EB] p-4">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 font-semibold">
                  {f.q}<ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-[#4B5563]">{f.a}</p>
              </details>
            ))}
          </section>
        ) : null}
      </div>
    </main>
  );
};

export default ProductBookClient;
