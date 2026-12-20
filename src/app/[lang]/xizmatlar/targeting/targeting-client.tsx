'use client';

import type { FC } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  Crosshair,
  Instagram,
  MessageSquare,
  Minus,
  Music2,
  Rocket,
  Search,
  Send,
  Settings2,
  SlidersHorizontal,
  Target,
  Users,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { TargetingTier } from '@/lib/service-pages/targeting';
import { cn } from '@/lib/utils';
import { AudienceDots, ReportVisual } from './targeting-visuals';
import type targetingUz from '@/locales/targeting-uz.json';

type Copy = typeof targetingUz;
type Props = { copy: Copy; tiers: TargetingTier[]; currency: string; reportLink?: string };

const includedIcons = [Settings2, Users, Rocket, SlidersHorizontal, Crosshair, BarChart3];
const platformIcons = [Instagram, Send, Search, Music2, Bot];
const processIcons = [MessageSquare, Settings2, Rocket, SlidersHorizontal, BarChart3];
const RECOMMENDED_TIER = 'targeting-premium';

/** `service` zaxira ariza oynasiga uzatiladi: Oisha vidjeti yuklanmasa ham lid qaysi xizmat uchunligi yo'qolmaydi. */
function openContactModal(service: string) {
  window.dispatchEvent(
    new CustomEvent('openContactModal', {
      detail: { intent: 'project', service, source: 'targeting_page', section: 'targeting_page' },
    })
  );
}

const eyebrowClass =
  'inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2554FF]';
const primaryButtonClass =
  'group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[#2554FF] px-8 text-base font-semibold text-white hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2554FF]';

const TargetingClient: FC<Props> = ({ copy: t, tiers, currency, reportLink }) => {
  const tierNames = new Map(Object.entries(t.pricing.tierNames));

  return (
    <div className="min-h-screen bg-white pt-20 text-[#0A0B0E]">
      {/* Hero */}
      <section className="border-b border-slate-200 py-14 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14">
            <div>
              <div className={eyebrowClass}>
                <Target className="h-4 w-4" aria-hidden="true" />
                {t.hero.eyebrow}
              </div>
              <h1 className="mt-6 max-w-4xl text-balance text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                {t.hero.title}
              </h1>
              <p className="mt-5 max-w-3xl text-pretty text-xl font-semibold leading-8 text-[#2554FF] sm:text-2xl">
                {t.hero.subtitle}
              </p>
              <p className="mt-5 max-w-2xl text-pretty text-base leading-8 text-slate-600 sm:text-lg">
                {t.hero.description}
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"

                  onClick={() => openContactModal(t.hero.eyebrow)}
                  className={primaryButtonClass}
                >
                  {t.hero.primaryCta}
                  <ArrowRight
                    className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
                <Link
                  href="#targeting-tariffs"
                  className="inline-flex h-14 items-center justify-center rounded-full border border-slate-200 bg-white px-8 text-base font-semibold text-[#0A0B0E] hover:border-[#0A0B0E]"
                >
                  {t.hero.secondaryCta}
                </Link>
              </div>
            </div>
            <div>
              <ReportVisual
                labels={t.hero.report}
                platforms={t.platforms.items.map((platform) => platform.name)}
              />
              {reportLink && (
                <a href="#targeting-report" className="mt-2 inline-flex min-h-12 items-center gap-2 font-semibold text-[#1D4ED8] underline underline-offset-4">
                  {reportLink} <ArrowRight aria-hidden="true" size={18} />
                </a>
              )}
            </div>
          </div>

          <h2 className="mt-16 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            {t.platforms.title}
          </h2>
          <ul className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-5">
            {t.platforms.items.map((platform, index) => {
              const Icon = platformIcons[index % platformIcons.length];
              return (
                <li key={platform.name} className="bg-white p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2554FF]/10 text-[#2554FF]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-base font-bold">{platform.name}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{platform.description}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Tariflar */}
      <section id="targeting-tariffs" className="scroll-mt-24 bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className={eyebrowClass}>{t.pricing.eyebrow}</div>
          <h2 className="mt-5 text-balance text-3xl font-bold tracking-tight sm:text-5xl">
            {t.pricing.title}
          </h2>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {tiers.map((tier) => {
              const featured = tier.id === RECOMMENDED_TIER;
              return (
                <article
                  key={tier.id}
                  className={cn(
                    'flex flex-col rounded-2xl p-7 sm:p-8',
                    featured ? 'bg-[#0A0B0E] text-white' : 'border border-slate-200 bg-white'
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3
                      className={cn(
                        'text-2xl font-bold',
                        featured ? 'text-white' : 'text-[#0A0B0E]'
                      )}
                    >
                      {tierNames.get(tier.id) ?? tier.id}
                    </h3>
                    {featured && (
                      <span className="rounded-full bg-[#2554FF] px-3 py-1 text-xs font-semibold text-white">
                        {t.pricing.recommended}
                      </span>
                    )}
                  </div>
                  <p className="mt-6 text-4xl font-bold tabular-nums tracking-tight">
                    {tier.price}
                  </p>
                  <p className={cn('mt-1 text-sm', featured ? 'text-slate-300' : 'text-slate-500')}>
                    {currency} · {t.pricing.perMonth}
                  </p>
                  <p
                    className={cn(
                      'mt-5 text-sm leading-6',
                      featured ? 'text-slate-300' : 'text-slate-600'
                    )}
                  >
                    {tier.audience}
                  </p>
                  <ul
                    className={cn(
                      'mt-6 flex-grow space-y-3 border-t pt-6',
                      featured ? 'border-white/15' : 'border-slate-200'
                    )}
                  >
                    {tier.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm leading-6">
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[#2554FF]"
                          aria-hidden="true"
                        />
                        <span className={featured ? 'text-slate-100' : 'text-slate-700'}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"

                    onClick={() =>
                      openContactModal(`${t.hero.eyebrow} — ${tierNames.get(tier.id) ?? tier.id}`)
                    }
                    className={cn(
                      'mt-8 inline-flex h-12 items-center justify-center rounded-full px-6 text-sm font-semibold text-white hover:bg-[#1D4ED8]',
                      featured ? 'bg-[#2554FF]' : 'bg-[#0A0B0E]'
                    )}
                  >
                    {t.hero.primaryCta}
                  </button>
                </article>
              );
            })}
          </div>
          <p className="mt-6 max-w-3xl text-sm leading-6 text-slate-600">{t.pricing.note}</p>
        </div>
      </section>

      {/* Muammo va yechim */}
      <section className="border-y border-slate-200 py-16 sm:py-24">
        <div className="mx-auto grid max-w-[1320px] gap-5 px-5 md:px-8 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-slate-50 p-7 sm:p-9">
            <div className="mb-7 rounded-xl border border-slate-200 bg-white p-4">
              <AudienceDots />
            </div>
            <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
              {t.problem.title}
            </h2>
            <p className="mt-4 text-base leading-8 text-slate-600">{t.problem.description}</p>
          </article>
          <article className="rounded-2xl bg-[#0A0B0E] p-7 text-white sm:p-9">
            <div className="mb-7 rounded-xl bg-white/5 p-4">
              <AudienceDots targeted />
            </div>
            <h2 className="text-balance text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t.solution.title}
            </h2>
            <p className="mt-4 text-base leading-8 text-slate-300">{t.solution.description}</p>
          </article>
        </div>
      </section>

      {/* Tarkib */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className={eyebrowClass}>{t.included.eyebrow}</div>
          <h2 className="mt-5 text-balance text-3xl font-bold tracking-tight sm:text-5xl">
            {t.included.title}
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.included.items.map((item, index) => {
              const Icon = includedIcons[index % includedIcons.length];
              return (
                <article key={item.title} className="rounded-2xl border border-slate-200 p-6">
                  <Icon className="h-6 w-6 text-[#2554FF]" aria-hidden="true" />
                  <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-7">
              <h2 className="text-2xl font-bold tracking-tight">{t.notIncluded.title}</h2>
              <ul className="mt-5 space-y-3">
                {t.notIncluded.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-slate-700"
                  >
                    <Minus className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </aside>
            <aside className="rounded-2xl border border-slate-200 p-7">
              <h2 className="text-2xl font-bold tracking-tight">{t.audience.title}</h2>
              <ul className="mt-5 space-y-3">
                {t.audience.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-slate-700"
                  >
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#2554FF]" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* Jarayon */}
      <section className="bg-[#0A0B0E] py-16 text-white sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <h2 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t.process.title}
          </h2>
          <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-white/10">
            {t.process.steps.map((step, index) => {
              const Icon = processIcons[index % processIcons.length];
              return (
                <li
                  key={step}
                  className="grid grid-cols-[auto_1fr] items-center gap-4 bg-[#0A0B0E] py-5 sm:grid-cols-[56px_48px_1fr]"
                >
                  <span className="hidden font-mono text-sm font-semibold text-[#2554FF] sm:block">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-base leading-7 text-slate-100 sm:text-lg">{step}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Yakuniy chaqiriq */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className="grid gap-8 rounded-3xl border border-slate-200 bg-slate-50 px-6 py-12 sm:px-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className={eyebrowClass}>{t.cta.brandLabel}</div>
              <h2 className="mt-5 max-w-3xl text-balance text-3xl font-bold tracking-tight sm:text-5xl">
                {t.cta.title}
              </h2>
              <p className="mt-4 max-w-2xl text-pretty text-base leading-8 text-slate-600 sm:text-lg">
                {t.cta.description}
              </p>
            </div>
            <button
              type="button"

              onClick={() => openContactModal(t.hero.eyebrow)}
              className={primaryButtonClass}
            >
              {t.cta.button}
              <ArrowRight
                className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>

      {/* Savol-javob */}
      <section className="pb-20 sm:pb-28">
        <div className="mx-auto max-w-4xl px-5 md:px-8">
          <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            {t.faq.title}
          </h2>
          <Accordion type="single" collapsible defaultValue="item-0" className="mt-8">
            {t.faq.items.map((item, index) => (
              <AccordionItem
                key={item.question}
                value={`item-${index}`}
                className="border-b border-slate-200"
              >
                <AccordionTrigger className="text-left text-base font-semibold hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-base leading-7 text-slate-600">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </div>
  );
};

export default TargetingClient;
