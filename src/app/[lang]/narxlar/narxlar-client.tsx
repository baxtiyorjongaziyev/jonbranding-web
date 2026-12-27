'use client';

import { pricingWork, serviceWork } from './pricing-work';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight, ArrowRight, Plus, Check } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { getSalesContent } from '@/lib/sales-content';
import type { SalesUi, Service, ServiceId } from '@/lib/sales-content';
import { cn } from '@/lib/utils';
import FreeOffer from '@/components/sections/free-offer';
import LeadModal from '@/components/sales/lead-modal';
import type uz from '@/locales/uz.json';

export type ServiceCase = {
  slug: string;
  title: string;
  client: string;
  category: string;
  categoryLabel: string;
  coverImage: string;
  sirokImage?: string;
  gallery?: string[];
  href?: string;
};

type Props = {
  lang: Locale;
  cases: ServiceCase[];
  policy: typeof uz.pricingPolicy;
};

// Sanity embeds the original pixel dimensions in the asset filename.
function photoRatio(item: ServiceCase) {
  if (item.slug === 'belif') return 640 / 1136;
  if (item.slug === 'unvan') return 640 / 359;
  const size = item.coverImage.match(/-(\d+)x(\d+)\.[a-z]+/i);
  return size && Number(size[2]) > 0 ? Number(size[1]) / Number(size[2]) : 1.5;
}

function WorkRow({
  items,
  lang,
  compact = false,
  priority = false,
  limit,
}: {
  items: ServiceCase[];
  lang: Locale;
  compact?: boolean;
  priority?: boolean;
  limit: number;
}) {
  const ratios = items.map(photoRatio);
  const sum = ratios.reduce((a, b) => a + b, 0);
  return (
    <div
      className={cn('mx-auto grid w-full items-start gap-2 self-center', compact ? 'lg:gap-3' : 'sm:gap-3')}
      style={{
        gridTemplateColumns: ratios.map((r) => (items.length === 1 ? 1 : r) + 'fr').join(' '),
        maxWidth: 'calc(' + sum + ' * ' + limit + 'svh + ' + (items.length - 1) * 8 + 'px)',
      }}
    >
      {items.map((item, i) => (
        <a
          key={item.slug + item.coverImage}
          href={workLink(item, lang)}
          className="block min-w-0 hover:text-[#2554FF]"
        >
          <span
            className={cn(
              'relative block w-full overflow-hidden bg-[#F4F5F7]',
              compact ? 'rounded-lg' : 'rounded-xl sm:rounded-2xl'
            )}
            style={{ aspectRatio: ratios[i] }}
          >
            <Image
              src={item.coverImage}
              unoptimized={item.coverImage.startsWith('/')}
              alt={item.title}
              fill
              priority={priority}
              sizes={
                compact
                  ? '(min-width:1024px) 32vw, 48vw'
                  : '(min-width:1360px) 680px, (min-width:1024px) 52vw, 75vw'
              }
              className="object-contain"
            />
          </span>
          <span
            className={cn(
              'mt-1 flex items-center justify-between gap-1 text-xs font-medium',
              compact ? 'sm:text-sm' : 'sm:mt-2 sm:text-base'
            )}
          >
            {item.title.split(' Café')[0]}
            {!compact && <ArrowUpRight className="hidden shrink-0 sm:block" size={18} aria-hidden="true" />}
          </span>
        </a>
      ))}
    </div>
  );
}
function workLink(item: ServiceCase, lang: Locale) {
  return item.href ?? getLocalizedPath(lang, '/portfolio/' + item.slug);
}

function frame(item: ServiceCase, key?: string) {
  return { ...item, coverImage: item.gallery?.find((src) => key && src.includes('/' + key)) ?? item.coverImage };
}

const serviceFrames: Partial<Record<ServiceId, string[]>> = {
  'brand-strategy': ['8349a0ae5b'],
  naming: ['', '', '0ab20c35c7', 'b600c4dbd8'],
  logo: ['f3668112c2', 'e8c5ce8293', '309f735bd3'],
  'visual-identity': ['2a17ba5011', '64549e0882'],
  brandbook: ['23252a9100', '5536c7e6a8'],
  packaging: ['bd594c476a', '074f84a334'],
  'packaging-extra': ['c31e687a27', 'fa168a8489'],
};

const mono = { fontFamily: 'var(--font-mono), "JetBrains Mono", monospace' } as const;
const numerals = { fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' } as const;

function Label({ children }: { children: string }) {
  return (
    <p className="mb-2 text-[10px] uppercase text-neutral-600" style={{ ...mono, letterSpacing: '0.12em' }}>
      {children}
    </p>
  );
}

type ServiceRowProps = {
  lang: Locale;
  service: Service;
  number: number;
  ui: SalesUi;
  cases: ServiceCase[];
  certificates: string;
  report: typeof uz.pricingPolicy.report;
  onCta: (service: string) => void;
};

function ServiceRow({ lang, service, number, ui, cases, certificates, report, onCta }: ServiceRowProps) {
  return (
    <article
      id={'service-' + service.id}

      className="grid min-h-[calc(100svh-4rem)] scroll-mt-16 content-center gap-2 py-4 lg:grid-cols-[5fr_7fr] lg:gap-3 lg:py-8"
    >
      <div className="rounded-2xl bg-[#F4F5F7] p-3 lg:flex lg:min-h-[28svh] lg:flex-col lg:justify-center lg:p-8">
        <div className="mb-2 text-sm font-medium text-[#2554FF]" style={mono}>
          {String(number).padStart(2, '0')} / {ui.eyebrows.services}
        </div>
        <h3 className="text-[clamp(2rem,4vw,4rem)] font-semibold leading-[1.06] tracking-[-0.04em]">
          {service.name}
        </h3>
        <p
          className={cn(
            'mt-2 max-w-md text-sm leading-snug text-neutral-600 sm:text-lg',
            service.id === 'brand-strategy' && cases.length > 0 && 'max-sm:sr-only'
          )}
        >
          {service.id.startsWith('targeting-') ? service.audience : service.lead}
        </p>
      </div>
      <div className="rounded-2xl bg-[#2554FF] px-4 py-3 text-white lg:col-start-1 lg:row-start-2 lg:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="text-2xl font-semibold sm:text-4xl" style={numerals}>
            {service.price} <span className="text-base font-normal">{ui.currency}</span>
          </p>
          {service.duration && <p className="mt-1 text-sm text-white">{service.duration}</p>}
        </div>
        {service.addon && (
          <p className="mt-2 flex items-center justify-between gap-3 border-t border-neutral-200 pt-2 text-sm">
            <span className="text-white">{service.addon.label}</span>
            <span className="whitespace-nowrap font-medium" style={numerals}>
              {service.addon.price}
            </span>
          </p>
        )}
        {service.note && (
          <p className="mt-3 text-xs text-white" style={{ lineHeight: 1.6 }}>
            {service.note}
          </p>
        )}
      </div>
      <div className="grid gap-2 lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:gap-3">
        {service.id.startsWith('targeting-') && (
          <section className="rounded-2xl bg-[#F4F5F7] p-4 lg:p-7">
            <h4 className="mb-3 font-semibold">{report.title}</h4>
            <ul className="grid grid-cols-3 gap-2 text-xs sm:text-base">
              {[report.spend, report.leads, report.cost].map((label) => (
                <li key={label} className="border-t-2 border-[#2554FF] pt-2">
                  {label}
                </li>
              ))}
            </ul>
          </section>
        )}
        {cases.length > 0 && <WorkRow lang={lang} items={cases} compact limit={cases.length === 1 ? 9 : 19} />}
        {(service.id === 'trademark-standard' || service.id === 'trademark-express') && (
          <a
            className="flex min-h-12 items-center justify-between rounded-xl bg-[#F4F5F7] px-4 text-sm font-medium hover:text-[#2554FF]"
            href={getLocalizedPath(lang, '/xizmatlar/patent') + '#certificates'}
          >
            {certificates}
            <ArrowUpRight size={18} />
          </a>
        )}
        <div className="flex flex-col justify-center rounded-2xl border border-[#e5e7eb] px-4 py-3 lg:min-h-[28svh] lg:p-8">
          <Label>{ui.services.deliverables}</Label>
          <ul className="flex flex-col gap-0.5 lg:gap-3">
            {service.deliverables.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 border-b border-neutral-100 pb-0 text-sm lg:pb-2 lg:text-base text-neutral-700 last:border-b-0"
                style={{ lineHeight: 1.35 }}
              >
                <span className="mt-[3px] shrink-0 text-xs text-neutral-900">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <button
        data-pricing-order=""
        type="button"
        onClick={() => onCta(service.name)}

        className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-[#0A0B0E] px-5 py-3 text-left text-sm font-semibold text-white hover:bg-[#1D4ED8] lg:min-h-20 lg:px-8 lg:text-lg"
      >
        {service.cta}
        <ArrowRight className="shrink-0" size={20} />
      </button>
    </article>
  );
}

/** Narxlar, tarkib va to‘lov tartibi, keyin alohida xizmatlar. */
export default function NarxlarClient({ lang, cases, policy }: Props) {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const buttons = document.querySelectorAll('[data-pricing-order]');
    const overlapping = new Set<Element>();
    let observer: IntersectionObserver;
    const observeBottomEdge = () => {
      observer?.disconnect();
      overlapping.clear();
      // Reserve the bottom 128px for contact launchers and the cookie prompt.
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) overlapping.add(entry.target);
          else overlapping.delete(entry.target);
        }
        document.body.toggleAttribute('data-order-at-bottom', overlapping.size > 0);
      }, { rootMargin: `-${Math.max(0, document.documentElement.clientHeight - 128)}px 0px 0px` });
      buttons.forEach(button => observer.observe(button));
    };
    observeBottomEdge();
    window.addEventListener('resize', observeBottomEdge);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observeBottomEdge);
      document.body.removeAttribute('data-order-at-bottom');
    };
  }, []);

  const { serviceGroups: SERVICE_GROUPS, packages, faqs: FAQS, ui } = getSalesContent(lang);
  const offers = ['premium', 'standard', 'identity', 'vip'].flatMap((id) =>
    packages.filter((pkg) => pkg.id === id)
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [presetService, setPresetService] = useState(ui.notSure);

  const openModal = (service: string) => {
    setPresetService(service);
    setModalOpen(true);
  };

  const casesFor = (id: ServiceId) =>
    (serviceWork[id] ?? []).flatMap((slug, i) => {
      const item = cases.find((c) => c.slug === slug);
      if (!item) return [];
      const list = [frame(item, serviceFrames[id]?.[i])];
      if (id === 'packaging-extra' && item.sirokImage)
        list.push({ ...item, title: policy.miroSirok, coverImage: item.sirokImage });
      return list;
    });
  // Raqamlash guruhlar bo'ylab davom etadi: 01…10.
  const serviceNumbers = new Map(
    SERVICE_GROUPS.flatMap((group) => group.items).map((service, i) => [service.id, i + 1])
  );

  const displayName = (name: string) =>
    name.length > 8 || name === 'VIP' ? name : name.slice(0, 1) + name.slice(1).toLowerCase();
  const rows = Array.from(new Set(offers.flatMap((pkg) => pkg.features)));
  return (
    <div className="bg-white text-black">
      <section id="packages" className="mx-auto max-w-[1360px] scroll-mt-20 px-4 pt-16 sm:px-9 xl:px-14">
        {offers.map((current, index) => {
          const examples = pricingWork[current.id].flatMap((slug) =>
            cases.filter((item) => item.slug === slug).slice(0, 1)
          );

          if (current.id === 'premium' && examples[1]) examples[1] = frame(examples[1], 'b9680b3369');
          const sirok = current.id === 'vip' && examples.find((item) => item.sirokImage);
          if (sirok && sirok.sirokImage)
            examples.push({ ...sirok, title: policy.miroSirok, coverImage: sirok.sirokImage });

          const wide = examples.length === 2 && current.id !== 'standard';
          const infoWidth = wide ? 'lg:col-span-4' : 'lg:col-span-5';
          return (
            <article
              key={current.id}
              id={'offer-' + current.id}
              className={cn(
                'flex min-h-[calc(100svh-4rem)] scroll-mt-16 flex-col justify-center py-2 sm:py-5',
                lang === 'ru' && current.id === 'vip' && 'md:max-lg:py-2',
                index > 0 && 'border-t border-neutral-200'
              )}
            >
              {index === 0 && (
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3 md:mb-6">
                  <h1 className="text-[clamp(2rem,4vw,4rem)] font-semibold leading-[1.06] tracking-[-0.055em]">
                    {policy.title} <em className="serif-highlight text-[#2554FF]">{policy.accent}</em>
                  </h1>
                  <a
                    className="hidden min-h-11 items-center gap-4 border-b border-black text-sm font-medium hover:text-[#2554FF] md:inline-flex"
                    href="#services"
                  >
                    {policy.priceList}
                    <ArrowDown size={17} />
                  </a>
                </div>
              )}

              <div
                className={cn(
                  'grid grid-cols-2 gap-2 lg:grid-cols-12 lg:gap-3',
                  lang === 'ru' && current.id === 'vip' && 'md:max-lg:gap-y-1.5'
                )}
              >
                <div
                  className={cn(
                    'col-span-2 grid content-center gap-2 lg:gap-3',
                    wide ? 'lg:col-span-12' : 'lg:col-span-7 lg:row-span-3'
                  )}
                >
                  {examples.length ? (
                    current.id === 'vip' ? (
                      <>
                        <WorkRow lang={lang} items={examples.slice(0, 2)} limit={19} />
                        {examples.length > 2 && <WorkRow lang={lang} items={examples.slice(2)} limit={19} />}
                      </>
                    ) : (
                      <WorkRow lang={lang} items={examples} priority={index === 0} limit={wide ? 36 : 47} />
                    )
                  ) : (
                    <div className="flex flex-col justify-center rounded-2xl bg-[#0A0B0E] p-5 text-white sm:p-10">
                      <h3 className="mb-4 text-sm text-white">{policy.included}</h3>
                      <ul>
                        {current.features.map((f) => (
                          <li
                            key={f}
                            className="border-t border-white/40 py-1 text-lg font-medium tracking-tight sm:py-4 sm:text-4xl lg:py-5"
                          >
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div
                  className={cn(
                    'col-span-2 flex flex-col justify-center rounded-2xl bg-[#F4F5F7] px-4 py-3 lg:p-7',
                    infoWidth,
                    !examples.length && 'lg:row-span-2'
                  )}
                >
                  <h2
                    className={cn(
                      'font-semibold leading-[1.08] tracking-[-0.045em]',
                      current.id === 'identity' ? 'text-3xl sm:text-4xl' : 'text-[32px] sm:text-[56px]'
                    )}
                  >
                    {displayName(current.name)}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600 sm:text-base">{policy.summary[current.id]}</p>
                </div>
                {examples.length > 0 && (
                  <ul
                    className={cn(
                      infoWidth,
                      'col-span-2 grid grid-cols-2 content-center gap-x-2 gap-y-1 rounded-2xl border border-[#e5e7eb] px-3 py-3 sm:gap-y-3 lg:px-6 lg:py-5'
                    )}
                    aria-label={policy.included}
                  >
                    {current.features.map((f) => (
                      <li className="flex gap-1 sm:gap-2 text-[14px] leading-5 sm:text-[15px]" key={f}>
                        <Check
                          className="mt-0.5 shrink-0 text-[#2554FF]"
                          size={16}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        {f}
                      </li>
                    ))}
                  </ul>
                )}

                <div
                  className={cn(
                    infoWidth,
                    'col-span-2 flex flex-col justify-center rounded-2xl bg-[#2554FF] px-4 py-3 text-white lg:px-7 lg:py-5'
                  )}
                >
                  <p className="text-[27px] font-semibold leading-tight tracking-tight tabular-nums sm:text-4xl">
                    {current.price} <span className="text-base font-normal tracking-normal">{ui.currency}</span>
                  </p>

                  <p className="mt-1 text-xs text-white sm:text-sm">
                    {policy.save} {current.saving} {ui.currency}
                  </p>
                </div>
                <div className="flex flex-col justify-center rounded-2xl bg-[#F4F5F7] px-4 py-2 lg:col-span-4 lg:px-7 lg:py-5">
                  <span className="text-xs text-neutral-600 sm:text-sm">{ui.services.duration}</span>
                  <strong className="font-semibold tracking-tight sm:text-2xl">{current.duration}</strong>
                </div>
                <div className="flex flex-col justify-center rounded-2xl bg-[#F4F5F7] px-4 py-2 lg:col-span-3 lg:px-7 lg:py-5">
                  <span className="text-xs text-neutral-600 sm:text-sm">{policy.payLabel}</span>
                  <strong className="font-semibold tracking-tight sm:text-2xl">
                    {current.id === 'standard' ? '50/50' : '50/30/20'}
                  </strong>
                </div>
                <button
                  data-pricing-order=""
                  type="button"
                  onClick={() => openModal(current.name + ' ' + ui.modal.packageSuffix)}

                  className="col-span-2 flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-[#0A0B0E] px-5 py-3 text-left font-semibold text-white hover:bg-[#1D4ED8] lg:col-span-5 lg:px-7 lg:text-xl"
                >
                  {policy.ask}
                  <ArrowRight size={22} />
                </button>
              </div>
            </article>
          );
        })}
        <details className="group border-y border-neutral-300">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-6 text-xl font-semibold tracking-tight md:text-2xl">
            {policy.compare}
            <Plus className="group-open:rotate-45" aria-hidden="true" />
          </summary>
          <div className="overflow-x-auto pb-5">
            <table className="w-full min-w-[460px] text-center text-xs sm:text-sm">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-white text-left">{ui.eyebrows.services}</th>
                  {offers.map((p) => (
                    <th scope="col" className="p-2" key={p.id}>
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((f) => (
                  <tr className="border-t border-neutral-200" key={f}>
                    <th scope="row" className="sticky left-0 bg-white py-3 pr-2 text-left font-normal">
                      {f}
                    </th>
                    {offers.map((p) => (
                      <td key={p.id}>{p.features.includes(f) ? '✓' : '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <div className="grid gap-4 py-8 text-sm leading-relaxed text-neutral-600 md:grid-cols-2">
          <p>{policy.payment}</p>
          <p>
            {policy.terms} {ui.packages.note}
          </p>
        </div>
        <div className="mb-16 mt-4">
          <FreeOffer kind="diagnostics" placement="narxlar" lang={lang} />
        </div>
        <section id="services" className="scroll-mt-16">
          <h2 className="mb-5 text-3xl font-semibold tracking-tight sm:text-5xl">{policy.priceList}</h2>
          {SERVICE_GROUPS.flatMap((group) => group.items).map((service) => (
            <ServiceRow
              lang={lang}
              key={service.id}
              service={service}
              number={serviceNumbers.get(service.id) ?? 0}
              ui={ui}
              cases={casesFor(service.id)}
              certificates={policy.certificates}
              report={policy.report}
              onCta={openModal}
            />
          ))}
          <p
            className="mt-10 text-center text-[11px] uppercase text-neutral-600"
            style={{ ...mono, letterSpacing: '0.06em' }}
          >
            {ui.services.note}
          </p>
        </section>
        <details className="group/list mb-16 border-b border-neutral-300">
          <summary className="flex cursor-pointer list-none items-center justify-between py-6 text-xl font-semibold">
            <span>
              {ui.faq.pre} {ui.faq.hi}
            </span>
            <Plus aria-hidden="true" className="group-open/list:rotate-45" />
          </summary>
          {FAQS.map((faq) => (
            <details key={faq.q} className="group border-t border-neutral-200">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-5 font-medium">
                {faq.q}
                <Plus aria-hidden="true" className="shrink-0 group-open:rotate-45" />
              </summary>
              <p className="max-w-3xl pb-6 leading-relaxed text-neutral-600">{faq.a}</p>
            </details>
          ))}
        </details>
      </section>
      <LeadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        presetService={presetService}
        source="narxlar"
        lang={lang}
        intent="consultation"
      />
    </div>
  );
}
