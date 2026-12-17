'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { trackEvent } from '@/lib/analytics';
import { getSalesContent, serviceCategories } from '@/lib/sales-content';
import type { SalesUi, Service, ServiceId } from '@/lib/sales-content';
import { cn } from '@/lib/utils';
import LeadModal from '@/components/sales/lead-modal';
import type uz from '@/locales/uz.json';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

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
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-neutral-100">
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
const h2Style = { fontSize: 'clamp(28px, 3.8vw, 44px)', letterSpacing: '-0.03em', lineHeight: 1.08 } as const;

function Eyebrow({ label }: { label: string }) {
  return (
    <div className="mb-5 inline-flex items-center justify-center gap-2 rounded-full border border-blue-500/20 bg-blue-50/80 px-3.5 py-1.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2554FF]">
      <span className="w-1.5 h-1.5 rounded-full bg-[#2554FF] animate-pulse" />
      <span>{label}</span>
    </div>
  );
}

function Label({ children }: { children: string }) {
  return (
    <p className="mb-4 text-[10px] uppercase text-neutral-400" style={{ ...mono, letterSpacing: '0.12em' }}>
      {children}
    </p>
  );
}

/** Havola `#service-logo` kabi bo'lsa, shu xizmat qatorini ochadi (bosh sahifa va tez tanlovdan keladi). */
function useOpenServiceFromHash() {
  useEffect(() => {
    const openFromHash = () => {
      // Xizmat id'lari ASCII: dekodlash shart emas (noto'g'ri `%` URIError tashlardi).
      const id = window.location.hash.slice(1);
      if (!id.startsWith('service-')) return;
      const target = document.getElementById(id);
      if (target instanceof HTMLDetailsElement) target.open = true;
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);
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

/**
 * Bitta xizmat — yig'iladigan qator. Yopiqligida nom, narx va muddat ko'rinadi,
 * ochilganda tarkib, foyda va o'sha xizmatga bog'langan tugma.
 * Matn DOM'da qoladi: qidiruv tizimi va sahifa ichidan qidirish uni topadi.
 */
function ServiceRow({ lang, service, number, ui, cases, showcase, onCta }: ServiceRowProps) {
  const showReel = service.id === 'brandbook' && showcase.length > 0;
  return (
    <details
      id={`service-${service.id}`}
      className="group scroll-mt-24 border-b border-neutral-200"
      onToggle={(event) => {
        if (event.currentTarget.open) {
          trackEvent({
            action: 'pricing_service_open',
            category: 'Pricing',
            label: service.id,
            source: 'narxlar',
          });
        }
      }}
    >
      <summary className="flex cursor-pointer list-none items-center gap-4 py-5 marker:hidden sm:gap-6 sm:py-6 [&::-webkit-details-marker]:hidden">
        <span className="w-6 shrink-0 text-[11px] text-neutral-400" style={mono}>
          {String(number).padStart(2, '0')}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className="block text-[17px] font-semibold leading-snug sm:text-xl"
            style={{ letterSpacing: '-0.02em' }}
          >
            {service.name}
          </span>
          <span className="mt-1 block text-sm text-neutral-500 sm:hidden" style={numerals}>
            {service.price} {ui.currency}
            {service.duration ? ` · ${service.duration}` : ''}
          </span>
        </span>
        <span className="hidden shrink-0 text-right sm:block">
          <span className="block text-xl font-bold" style={numerals}>
            {service.price} <span className="text-sm font-medium text-neutral-400">{ui.currency}</span>
          </span>
          {service.duration && (
            <span
              className="mt-0.5 block text-[11px] uppercase text-neutral-400"
              style={{ ...mono, letterSpacing: '0.06em' }}
            >
              {service.duration}
            </span>
          )}
        </span>
        <span
          className="hidden text-[11px] uppercase text-neutral-400 md:inline"
          style={{ ...mono, letterSpacing: '0.08em' }}
        >
          {ui.services.details}
        </span>
        <span
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-neutral-300 text-lg text-neutral-500 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
        >
          +
        </span>
      </summary>

      <div className="grid gap-10 pb-12 pt-2 sm:pl-12 md:grid-cols-2 md:gap-14">
        <div>
          <p
            className="text-neutral-700"
            style={{ fontSize: 'clamp(16px, 1.4vw, 18px)', lineHeight: 1.6, maxWidth: '40ch' }}
          >
            {service.lead}
          </p>

          {service.addon && (
            <p className="mt-6 flex items-center justify-between gap-3 border-t border-neutral-200 pt-4 text-sm">
              <span className="text-neutral-600">{service.addon.label}</span>
              <span className="whitespace-nowrap font-medium" style={numerals}>
                {service.addon.price}
              </span>
            </p>
          )}

          <div className="mt-6 rounded-2xl bg-neutral-50 p-5 sm:p-6">
            <p
              className="mb-2 text-[10px] uppercase text-neutral-400"
              style={{ ...mono, letterSpacing: '0.12em' }}
            >
              {ui.services.benefit}
            </p>
            <p className="text-[15px] text-neutral-900" style={{ lineHeight: 1.6 }}>
              {service.benefit}
            </p>
          </div>

          <p className="mt-6 text-sm text-neutral-500" style={{ lineHeight: 1.55 }}>
            <span className="text-[10px] uppercase text-neutral-400" style={{ ...mono, letterSpacing: '0.12em' }}>
              {ui.services.audience}{' '}
            </span>
            {service.audience}
          </p>
          {service.note && (
            <p className="mt-3 text-xs text-neutral-400" style={{ lineHeight: 1.6 }}>
              {service.note}
            </p>
          )}

          <button
            type="button"
            onClick={() => onCta(service.name)}
            className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-black px-8 py-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
          >
            {service.cta}
          </button>
        </div>

        <div>
          <Label>{ui.services.deliverables}</Label>
          <ul className="flex flex-col gap-3.5">
            {service.deliverables.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 border-b border-neutral-100 pb-3.5 text-[15px] text-neutral-700 last:border-b-0"
                style={{ lineHeight: 1.55 }}
              >
                <span className="mt-[3px] shrink-0 text-xs text-neutral-900">✓</span>
                {item}
              </li>
            ))}
          </ul>

          {service.proof && (
            <div className="mt-8 border-t border-neutral-200 pt-6">
              <Label>{service.proof.label}</Label>
              <ul className="flex flex-wrap gap-x-2 gap-y-2">
                {service.proof.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-neutral-200 px-3 py-1.5 text-sm text-neutral-700"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {showReel && (
          <div className="md:col-span-2">
            <Label>{ui.services.showcase}</Label>
            <ShowcaseReel images={showcase} />
          </div>
        )}

        {!showReel && cases.length > 0 && (
          <div className="md:col-span-2">
            <Label>{ui.services.cases}</Label>
            <div className="grid gap-4 sm:grid-cols-2">
              {cases.map((item) => (
                <a
                  key={item.slug}
                  href={getLocalizedPath(lang, '/portfolio/' + item.slug)}
                  className="group/case block overflow-hidden rounded-2xl border border-neutral-200 transition-colors hover:border-neutral-400"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
                    <Image
                      src={item.coverImage}
                      alt={[item.client || item.title, item.categoryLabel].filter(Boolean).join(' — ')}
                      fill
                      sizes="(max-width: 768px) 100vw, 45vw"
                      className="object-cover transition-transform duration-500 group-hover/case:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/case:scale-100"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-medium">{item.client}</p>
                      <p className="text-xs text-neutral-400">{item.categoryLabel}</p>
                    </div>
                    {item.result && (
                      <p className="shrink-0 text-right">
                        <span className="block text-sm font-bold" style={numerals}>
                          {item.result.value}
                        </span>
                        <span className="block text-[10px] text-neutral-400">{item.result.metric}</span>
                      </p>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </details>
  );
}

/** Narxlar, tarkib va to‘lov tartibi, keyin alohida xizmatlar. */
export default function NarxlarClient({ lang, cases, policy, showcase }: Props) {
  const { serviceGroups: SERVICE_GROUPS, packages, faqs: FAQS, ui } = getSalesContent(lang);
  const offers = ['standard', 'identity', 'premium', 'vip'].flatMap((id) =>
    packages.filter((pkg) => pkg.id === id)
  );
  const [choice, setChoice] = useState('premium');
  useEffect(() => {
    const selectFromLink = () => {
      const id = window.location.hash.replace(/^#offer-/, '');
      if (window.location.hash.startsWith('#offer-') && packages.some((pkg) => pkg.id === id)) setChoice(id);
    };
    selectFromLink();
    window.addEventListener('hashchange', selectFromLink);
    return () => window.removeEventListener('hashchange', selectFromLink);
  }, [packages]);
  const current = offers.find((pkg) => pkg.id === choice) ?? packages[0];
  const [modalOpen, setModalOpen] = useState(false);
  const [presetService, setPresetService] = useState(ui.notSure);
  useOpenServiceFromHash();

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

  const example = casesFor(
    current.id === 'vip'
      ? 'packaging'
      : current.id === 'standard'
        ? 'logo'
        : current.id === 'identity'
          ? 'visual-identity'
          : 'brandbook'
  )[0];
  const rows = Array.from(new Set(offers.flatMap((pkg) => pkg.features)));
  return (
    <div className="bg-white text-black">
      <section id="packages" className="mx-auto max-w-7xl scroll-mt-20 px-5 pt-24 sm:px-9 md:pt-32">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3 md:mb-10">
          <h1 className="text-[clamp(2rem,5vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.045em]">
            {policy.title}
          </h1>
          <a
            className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold text-[#2554FF] underline underline-offset-4"
            href="#services"
          >
            {policy.priceList} ↓
          </a>
        </div>
        <div
          className="grid grid-cols-2 gap-px border border-neutral-200 bg-neutral-200 md:grid-cols-4"
          role="group"
          aria-label={policy.title}
        >
          {offers.map((pkg) => (
            <button
              id={'offer-' + pkg.id}
              key={pkg.id}
              type="button"
              aria-pressed={choice === pkg.id}
              aria-controls="offer-details"
              onClick={() => setChoice(pkg.id)}
              className={cn(
                'relative flex scroll-mt-24 min-h-20 flex-col items-start justify-between gap-2 p-3 text-left transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 sm:p-5',
                choice === pkg.id ? 'bg-[#2554FF] text-white' : 'bg-white hover:bg-neutral-50'
              )}
            >
              <span className="text-[13px] font-semibold sm:text-base">{pkg.name}</span>
              <span className="text-lg font-semibold tracking-tight sm:text-2xl">
                {pkg.price} <small className="text-xs font-normal">{ui.currency}</small>
              </span>
            </button>
          ))}
        </div>
        <div id="offer-details" className="grid items-stretch gap-6 py-5 md:grid-cols-2 md:gap-14 md:py-12">
          <div aria-live="polite" aria-atomic="true">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{current.name}</h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-neutral-700">{current.audience}</p>
            <ul className="my-4 grid grid-cols-2 gap-2">
              {current.features.map((f) => (
                <li className="flex gap-2 text-sm" key={f}>
                  <span aria-hidden="true" className="text-[#2554FF]">
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <div className="space-y-1 border-t border-neutral-200 py-4 text-sm text-neutral-700">
              <p>
                {ui.services.duration} · {current.duration}
              </p>
              <p>
                {policy.payLabel} · {current.id === 'standard' ? '50/50' : '50/30/20'}
              </p>
              <p>
                {policy.fromLabel} · {current.separate} {ui.currency}
              </p>
              <p className="font-semibold text-[#2554FF]">
                {policy.save} · {current.saving} {ui.currency}
              </p>
            </div>
            <button
              type="button"
              id="package-cta"
              onClick={() => openModal(current.name + ' ' + ui.modal.packageSuffix)}
              className="flex min-h-14 w-full items-center justify-between gap-3 rounded-md bg-black px-5 py-3 text-left text-base font-semibold text-white hover:bg-[#2554FF]"
            >
              {ui.packages.cta}
              <span aria-hidden="true">↗</span>
            </button>
          </div>
          {example && (
            <a
              key={example.slug}
              href={getLocalizedPath(lang, '/portfolio/' + example.slug)}
              className="group flex flex-col"
            >
              <div className="relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-md bg-neutral-100">
                <Image
                  fill
                  sizes="(min-width: 768px) 50vw, 94vw"
                  className="object-cover"
                  src={example.coverImage}
                  alt={example.title}
                  priority
                />
              </div>
              <span className="mt-3 flex justify-between gap-3 text-sm">
                <span className="text-neutral-600">{policy.sample}</span>
                <strong>{example.title} ↗</strong>
              </span>
            </a>
          )}
        </div>
        <details className="border-y border-neutral-300">
          <summary className="cursor-pointer py-5 text-lg font-semibold">{policy.compare}</summary>
          <div className="overflow-x-auto pb-5">
            <table className="w-full min-w-[620px] text-center text-sm">
              <thead>
                <tr>
                  <th className="text-left">{ui.eyebrows.services}</th>
                  {offers.map((p) => (
                    <th scope="col" className="p-3" key={p.id}>
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((f) => (
                  <tr className="border-t border-neutral-200" key={f}>
                    <th scope="row" className="py-3 text-left font-normal">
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
        <div className="grid gap-4 py-9 md:grid-cols-3">
          <h2 className="text-2xl font-semibold">{ui.process.paymentTitle}</h2>
          <p className="leading-relaxed">{policy.payment}</p>
          <p className="leading-relaxed">
            {policy.terms} {ui.packages.note}
          </p>
        </div>
      </section>
      {/* ALOHIDA XIZMATLAR — YIG'ILADIGAN RO'YXAT */}
      <section id="services" className="scroll-mt-16 border-t border-neutral-200 px-5 py-20 sm:px-8 md:py-28">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <Eyebrow label={ui.eyebrows.services} />
            <h2 className="font-bold" style={h2Style}>
              {ui.services.pre} <span className="serif-highlight">{ui.services.hi}</span>
            </h2>
            <p
              className="mx-auto mt-5 text-neutral-600"
              style={{ fontSize: 17, lineHeight: 1.65, maxWidth: '46ch' }}
            >
              {ui.services.sub}
            </p>
          </motion.div>

          <div className="flex flex-col gap-12">
            {SERVICE_GROUPS.map((group) => (
              <div key={group.title}>
                <h3
                  className="border-b border-neutral-900 pb-3 text-[11px] uppercase text-neutral-900"
                  style={{ ...mono, letterSpacing: '0.12em' }}
                >
                  {group.title}
                </h3>
                {group.items.map((service) => (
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
              </div>
            ))}
          </div>

          <p
            className="mt-10 text-center text-[11px] uppercase text-neutral-400"
            style={{ ...mono, letterSpacing: '0.06em' }}
          >
            {ui.services.note}
          </p>
        </div>
      </section>
      {/* FAQ */}
      <section className="border-t border-neutral-200 px-5 py-20 sm:px-8 md:py-28">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="mb-12 text-center"
          >
            <Eyebrow label={ui.eyebrows.faq} />
            <h2 className="font-bold" style={h2Style}>
              {ui.faq.pre} <span className="serif-highlight">{ui.faq.hi}</span>
            </h2>
          </motion.div>

          <div className="flex flex-col">
            {FAQS.map((faq) => (
              <motion.details
                key={faq.q}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="group border-b border-neutral-200 py-5"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-[17px] font-medium marker:hidden">
                  {faq.q}
                  <span
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-neutral-400 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-4 text-[15px] text-neutral-600" style={{ lineHeight: 1.65, maxWidth: '60ch' }}>
                  {faq.a}
                </p>
              </motion.details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BLOK */}
      <section className="px-5 sm:px-8 py-20 md:py-28 bg-black text-white text-center">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
          <Eyebrow label={ui.eyebrows.talk} />
        </motion.div>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mx-auto max-w-2xl font-bold"
          style={{ fontSize: 'clamp(28px, 4vw, 46px)', letterSpacing: '-0.03em', lineHeight: 1.08, color: '#fff' }}
        >
          {ui.cta.pre} <span className="serif-highlight">{ui.cta.hi}</span>
        </motion.h2>
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mx-auto mt-5 text-neutral-300"
          style={{ fontSize: 17, lineHeight: 1.65, maxWidth: '42ch' }}
        >
          {ui.cta.sub}
        </motion.p>
        <motion.button
          type="button"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          onClick={() => openModal(ui.notSure)}
          className="mt-8 rounded-full bg-white text-black font-semibold px-8 py-4 text-sm hover:opacity-90 transition-opacity"
        >
          {ui.cta.button}
        </motion.button>
      </section>

      {/* FOOTER ABOVE */}
      <p
        className="px-5 py-10 text-center text-[11px] uppercase text-neutral-400"
        style={{ ...mono, letterSpacing: '0.06em', lineHeight: 1.7 }}
      >
        {ui.footnote}
      </p>

      {/* Har tugma "... bo'yicha maslahat" — shuning uchun oyna ham maslahat oynasi, xizmat oldindan belgilangan. */}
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
