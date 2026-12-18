'use client';

import { pricingWork } from './pricing-work';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight, ArrowRight, Plus, Check } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { getSalesContent, serviceCategories } from '@/lib/sales-content';
import type { SalesUi, Service, ServiceId } from '@/lib/sales-content';
import { cn } from '@/lib/utils';
import LeadModal from '@/components/sales/lead-modal';
import type uz from '@/locales/uz.json';

export type ServiceCase = {
  slug: string;
  title: string;
  client: string;
  category: string;
  categoryLabel: string;
  coverImage: string;
  result?: { metric: string; value: string };
};

type Props = {
  lang: Locale;
  cases: ServiceCase[];
  policy: typeof uz.pricingPolicy;
  showcase: string[];
};

function ShowcaseReel({ images }: { images: string[] }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (images.length < 2 || isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % images.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [images.length, isPaused]);

  return (
    <div onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
      <div className="relative h-[12svh] lg:h-[23svh] overflow-hidden rounded-2xl bg-neutral-100">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt="Jon.Branding keys lavhasi"
            fill
            sizes="(max-width: 768px) 100vw, 45vw"
            className="object-cover transition-opacity duration-500 motion-reduce:transition-none"
            style={{ opacity: i === index ? 1 : 0 }}
          />
        ))}
      </div>
      <div className="mt-3 flex gap-1.5" aria-hidden="true">
        {images.map((src, i) => (
          <span
            key={src}
            className="h-0.5 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none"
            style={{ background: i === index ? '#2554FF' : 'var(--color-neutral-200)' }}
          />
        ))}
      </div>
    </div>
  );
}

const mono = { fontFamily: 'var(--font-mono), "JetBrains Mono", monospace' } as const;
const numerals = { fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' } as const;

function Label({ children }: { children: string }) {
  return (
    <p className="mb-4 text-[10px] uppercase text-neutral-600" style={{ ...mono, letterSpacing: '0.12em' }}>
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
  showcase: string[];
  onCta: (service: string) => void;
};

function ServiceRow({ lang, service, number, ui, cases, showcase, onCta }: ServiceRowProps) {
  const showReel = service.id === 'brandbook' && showcase.length > 0;
  return (
    <article
      id={'service-' + service.id}
      className="grid min-h-[calc(100svh-4rem)] scroll-mt-16 content-center items-center gap-3 border-t border-neutral-200 py-4 sm:py-7 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-6"
    >
      <div>
        <div className="mb-2 text-sm font-medium text-[#2554FF]" style={mono}>
          {String(number).padStart(2, '0')} / {ui.eyebrows.services}
        </div>
        <h3 className="text-[clamp(2rem,4vw,4rem)] font-semibold leading-[1.06] tracking-[-0.04em]">
          {service.name}
        </h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600 sm:text-lg">{service.lead}</p>
        <p className="mt-3 text-2xl font-semibold sm:text-4xl" style={numerals}>
          {service.price} <span className="text-base font-normal">{ui.currency}</span>
        </p>
        {service.duration && <p className="mt-1 text-sm text-neutral-600">{service.duration}</p>}
        {service.addon && (
          <p className="mt-6 flex items-center justify-between gap-3 border-t border-neutral-200 pt-4 text-sm">
            <span className="text-neutral-600">{service.addon.label}</span>
            <span className="whitespace-nowrap font-medium" style={numerals}>
              {service.addon.price}
            </span>
          </p>
        )}
        {service.note && (
          <p className="mt-3 text-xs text-neutral-600" style={{ lineHeight: 1.6 }}>
            {service.note}
          </p>
        )}
      </div>
      <div className="lg:row-span-2">
        {showReel && (
          <div className="mb-3">
            <ShowcaseReel images={showcase} />
          </div>
        )}

        {!showReel && cases.length > 0 && (
          <div className="mb-3">
            <div className={cn('grid gap-3', cases.length > 1 && 'grid-cols-2')}>
              {cases.map((item) => (
                <a
                  key={item.slug}
                  href={getLocalizedPath(lang, '/portfolio/' + item.slug)}
                  className="group/case block overflow-hidden rounded-[4px] border border-neutral-200 transition-colors hover:border-neutral-400"
                >
                  <div className="relative h-[14svh] lg:h-[26svh] overflow-hidden bg-neutral-100">
                    <Image
                      src={item.coverImage}
                      alt={[item.client || item.title, item.categoryLabel].filter(Boolean).join(' — ')}
                      fill
                      sizes="(max-width: 768px) 100vw, 45vw"
                      className="object-cover transition-transform duration-500 group-hover/case:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/case:scale-100"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 px-2 py-2">
                    <div>
                      <p className="text-sm font-medium">{item.client}</p>
                      <p className="text-xs text-neutral-600">{item.categoryLabel}</p>
                    </div>
                    {item.result && (
                      <p className="shrink-0 text-right">
                        <span className="block text-sm font-bold" style={numerals}>
                          {item.result.value}
                        </span>
                        <span className="block text-[10px] text-neutral-600">{item.result.metric}</span>
                      </p>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
        <Label>{ui.services.deliverables}</Label>
        <ul className="flex flex-col gap-1.5">
          {service.deliverables.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 border-b border-neutral-100 pb-1 text-sm text-neutral-700 last:border-b-0"
              style={{ lineHeight: 1.35 }}
            >
              <span className="mt-[3px] shrink-0 text-xs text-neutral-900">✓</span>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:self-start">
        <button
          type="button"
          onClick={() => onCta(service.name)}
          className="inline-flex w-full items-center justify-center rounded-[4px] bg-black px-8 py-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
        >
          {service.cta}
        </button>
      </div>
    </article>
  );
}

/** Narxlar, tarkib va to‘lov tartibi, keyin alohida xizmatlar. */
export default function NarxlarClient({ lang, cases, policy, showcase }: Props) {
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

  const casesFor = (serviceId: ServiceId) => {
    const seen = new Set<string>();
    return serviceCategories(serviceId)
      .flatMap((category) => cases.filter((item) => item.category === category))
      .filter((item) => {
        if (seen.has(item.slug)) return false;
        seen.add(item.slug);
        return true;
      })
      .slice(0, 2);
  };

  // Raqamlash guruhlar bo'ylab davom etadi: 01…10.
  const serviceNumbers = new Map(
    SERVICE_GROUPS.flatMap((group) => group.items).map((service, i) => [service.id, i + 1])
  );

  const displayName = (name: string) =>
    name.length > 8 || name === 'VIP' ? name : name.slice(0, 1) + name.slice(1).toLowerCase();
  const rows = Array.from(new Set(offers.flatMap((pkg) => pkg.features)));
  return (
    <div className="bg-white text-black">
      <section id="packages" className="mx-auto max-w-[1360px] scroll-mt-20 px-5 pt-16 sm:px-9 xl:px-14">
        {offers.map((current, index) => {
          const examples = pricingWork[current.id].flatMap((slug) =>
            cases.filter((item) => item.slug === slug).slice(0, 1)
          );

          return (
            <article
              key={current.id}
              id={'offer-' + current.id}
              className={cn(
                'flex min-h-[calc(100svh-4rem)] scroll-mt-16 flex-col justify-center py-6 sm:py-9',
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
              <div className="grid items-center gap-y-5 lg:grid-cols-[1.45fr_1fr] lg:gap-x-[5%]">
                <div className="grid gap-2">
                  {examples.length ? (
                    examples.map((example) => (
                      <a
                        key={example.slug}

                        className={cn(
                          'group relative block overflow-hidden rounded-[4px] bg-neutral-100',
                          examples.length > 1 ? 'h-[15svh] lg:h-[32svh]' : 'h-[28svh] lg:h-[65svh]'
                        )}
                        href={getLocalizedPath(lang, '/portfolio/' + example.slug)}
                        aria-label={policy.selection + ' · ' + example.title}
                      >
                        <Image
                          className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.035]"
                          src={example.coverImage}
                          alt={example.title}
                          fill
                          priority={index === 0}
                          sizes="(min-width: 1360px) 760px, (min-width: 1024px) 59vw, 94vw"
                        />
                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pb-4 pt-16 text-white sm:px-7 sm:pb-7">
                          <strong className="text-lg font-medium tracking-tight sm:text-2xl">
                            {example.title}
                          </strong>
                          <span className="grid size-11 place-items-center rounded-full border border-white/70">
                            <ArrowUpRight size={22} />
                          </span>
                        </div>
                      </a>
                    ))
                  ) : (
                    <div className="bg-[#2554FF] p-6 text-white sm:p-10">
                      <h3 className="mb-4 text-sm text-white">{policy.included}</h3>
                      <ul>
                        {current.features.map((f) => (
                          <li
                            key={f}
                            className="border-t border-white/40 py-1 text-lg font-medium tracking-tight sm:py-4 sm:text-3xl"
                          >
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <div className="min-w-0 lg:self-center">
                  <h2
                    className={cn(
                      'font-semibold leading-[1.08] tracking-[-0.045em]',
                      current.id === 'identity' ? 'text-3xl sm:text-4xl' : 'text-[38px] sm:text-[56px]'
                    )}
                  >
                    {displayName(current.name)}
                  </h2>
                  <p className="mt-2 text-sm text-neutral-600 sm:text-base">{policy.summary[current.id]}</p>

                  {examples.length > 0 && (
                    <ul className="my-3 grid grid-cols-2 gap-x-3 gap-y-2 sm:my-5" aria-label={policy.included}>
                      {current.features.map((f) => (
                        <li className="flex gap-2 text-[14px] leading-5 sm:text-[15px]" key={f}>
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
                  <div className="flex flex-wrap items-center justify-between gap-2 border-y border-neutral-200 py-3 text-[13px] text-neutral-600 sm:py-4 sm:text-sm">
                    <span>
                      {ui.services.duration} ·{' '}
                      <strong className="font-medium text-black">{current.duration}</strong>
                    </span>
                    <span>
                      {policy.payLabel} ·{' '}
                      <strong className="font-medium text-black">
                        {current.id === 'standard' ? '50/50' : '50/30/20'}
                      </strong>
                    </span>
                  </div>
                  <p className="my-4 sm:my-4 text-[28px] font-semibold tracking-[-0.04em] tabular-nums sm:text-4xl">
                    {current.price} <span className="text-base font-normal tracking-normal">{ui.currency}</span>
                  </p>
                  <p className="mb-4 -mt-2 text-sm text-[#2554FF]">
                    {policy.save} {current.saving} {ui.currency}
                  </p>
                  <button
                    type="button"
                    onClick={() => openModal(current.name + ' ' + ui.modal.packageSuffix)}
                    className="flex min-h-14 w-full items-center justify-between gap-3 rounded-[4px] bg-[#2554FF] px-5 text-left font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    {policy.ask}
                    <ArrowRight size={22} />
                  </button>
                </div>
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
              showcase={showcase}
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
