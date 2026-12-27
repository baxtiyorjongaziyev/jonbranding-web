'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Check, Plus, Monitor, Smartphone, PanelsTopLeft, Layers, HelpCircle } from 'lucide-react';
import { openOishaDraft } from '@/lib/oisha-draft';
import { Clock3, MousePointerClick, Images, MessagesSquare, ArrowRight } from 'lucide-react';
import { StudioHero, Concepts } from './showcase';
import { Consultation, type Labels } from './consultation';
import type uz from '@/locales/uz.json';
import { cn } from '@/lib/utils';

type Copy = typeof uz.websiteDevelopment;

function WebsiteCheck({ c }: { c: Copy }) {
  const [active, setActive] = useState(0);
  const items = [
    { icon: MousePointerClick, label: c.auditBounce, title: c.auditFirst, tips: [c.auditA1, c.auditA2, c.auditA3] },
    { icon: Images, label: c.auditSilent, title: c.auditTrust, tips: [c.auditB1, c.auditB2, c.auditB3] },
    { icon: MessagesSquare, label: c.auditLost, title: c.auditReply, tips: [c.auditC1, c.auditC2, c.auditC3] },
  ];
  const item = items[active];
  return (
    <section id="website-check" className="grid scroll-mt-24 items-center gap-6 border-b border-gray-200 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20">
      <div>
        <p className="mb-4 text-sm font-semibold text-[#2554FF]">{c.auditFreeCheck}</p>
        <h2 id="check-title" className="max-w-[19ch] text-4xl font-bold leading-[1.05] tracking-[-0.045em] sm:text-5xl">{c.auditCheckTitle}</h2>
        <p className="my-5 max-w-lg leading-relaxed text-gray-600">{c.auditCheckIntro}</p>
        <div role="group" aria-labelledby="check-title">
          {items.map(({ icon: Icon, label }, i) => (
            <button key={label} type="button" aria-pressed={active === i} aria-controls="check-tips"
              onClick={() => {
                setActive(i);
                if (window.matchMedia?.('(max-width: 1023px)').matches) {
                  requestAnimationFrame(() => document.getElementById('check-result')?.scrollIntoView({ block: 'nearest' }));
                }
              }}
              className="flex w-full items-center gap-3 border-t border-gray-200 py-4 text-left font-medium aria-pressed:text-[#2554FF]">
              <Icon aria-hidden className="size-5 shrink-0" />{label}
              {i === active && <ArrowRight aria-hidden className="ml-auto size-5 shrink-0 rotate-90 lg:rotate-0" />}
            </button>
          ))}
        </div>
      </div>
      <div id="check-result" className="scroll-mb-48 rounded-3xl lg:scroll-mb-24 bg-[#0A0B0E] p-6 text-white sm:p-10">
        <div id="check-tips" aria-live="polite" aria-atomic="true">
          <div aria-hidden className="mb-7 flex items-center">
            {items.map(({ icon: Icon, title }, i) => (
              <div key={title} className="flex items-center last:flex-none [&:not(:last-child)]:flex-1 [&:not(:last-child)]:after:h-px [&:not(:last-child)]:after:flex-1 [&:not(:last-child)]:after:bg-white/30">
                <span className={cn('grid size-12 place-items-center rounded-full sm:size-16', active === i ? 'bg-[#2554FF] ring-8 ring-[#2554FF]/20' : 'border border-white/30 text-white/60')}><Icon /></span>
              </div>
            ))}
          </div>
          <h3 className="text-3xl font-semibold tracking-tight"><span className="text-white">{item.title}</span></h3>
          <ul className="my-6 space-y-4">
            {item.tips.map(tip => <li key={tip} className="flex gap-3 leading-relaxed"><Check aria-hidden className="mt-1 size-5 shrink-0 text-blue-300" />{tip}</li>)}
          </ul>
        </div>
        <button type="button" onClick={() => openOishaDraft([c.auditIssue, item.label + '.', c.auditStart].join(' '))}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black">
          {c.auditDiscuss}<ArrowUpRight aria-hidden className="size-4 shrink-0" />
        </button>
      </div>
    </section>
  );
}

export default function WebsiteLanding({ copy: c, exampleHref, lang, labels }: { copy: Copy; exampleHref: string; lang: string; labels: Labels }) {
  const [filter, setFilter] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [preview, setPreview] = useState<'landing' | 'company'>('company');
  const [mobile, setMobile] = useState(false);
  const title = preview === 'company' ? c.corporate : c.landing;
  const choices = [
    [c.single, c.landing, c.singleWhy, c.singleMap],
    [c.multiple, c.corporate, c.multipleWhy, c.multipleMap],
    [c.unsure, c.unsure, c.unsureWhy],
  ];
  const selected = choice === null ? null : choices[choice];
  const service = selected ? [c.title, selected[1]].join(' — ') : c.title;
  const request = (section: string, label: string, variant?: string) => {
    const requested = variant ? [c.title, variant].join(' — ') : service;
    window.dispatchEvent(new CustomEvent('openContactModal', {
      detail: { service: requested, source: 'website_development', intent: 'project', section, ctaText: label },
    }));
  };
  const form = { labels, lang, service, received: c.received, invalid: c.invalid };
  const steps = [[c.meeting, c.meetingText], [c.plan, c.planText], [c.design, c.designText], [c.launch, c.launchText]];
  return (
    <div className="bg-zinc-100 pt-16 text-[#0A0B0E] md:pt-20">
      <StudioHero c={c} onContact={() => request('hero', c.ask)} />
      <div className="mx-auto max-w-[1500px] px-4 pb-14 sm:px-8 lg:px-14">
        <WebsiteCheck c={c} />
        <section id="website-examples" className="scroll-mt-24 py-14 lg:py-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div>
              <h2 className="text-4xl font-bold tracking-[-0.045em] sm:text-6xl">{c.showcase}</h2>
              <p className="mt-4 max-w-lg leading-relaxed text-gray-600">{c.compareWork}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[c.all, c.live, c.concepts].map((label, i) => (
                <button type="button" key={label} aria-pressed={filter === i}
                  className="min-h-11 rounded-full border border-gray-300 px-4 py-2 text-sm font-medium aria-pressed:border-black aria-pressed:bg-black aria-pressed:text-white"
                  onClick={() => setFilter(i)}>{label}</button>
              ))}
            </div>
          </div>
          {filter !== 2 && <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <figure className="flex min-w-0 flex-col justify-center rounded-[28px] bg-white p-3">
          <div className="relative flex aspect-[5/3] items-center justify-center overflow-hidden rounded-3xl bg-[#2554FF]">
            <div className={cn('overflow-hidden bg-white shadow-2xl ring-1 ring-black/10 transition-transform motion-reduce:transition-none',
              mobile ? 'w-[27%] rounded-[12%/6%] border-[5px] border-[#0A0B0E]' : 'w-[82%] rounded-xl')}>
              {!mobile && <div aria-hidden className="flex items-center gap-1 border-b bg-gray-100 px-3 py-2">
                {[1,2,3].map(n => <span key={n} className="size-1.5 rounded-full bg-gray-400" />)}
                <span className="mx-auto pr-6 font-mono text-[10px] text-gray-600">jonbranding.uz</span>
              </div>}
              <Image unoptimized priority src={`/images/${preview}${mobile ? 390 : 1280}.jpg`}
                width={mobile ? 507 : 1088} height={mobile ? 1014 : 697}
                alt={`Jon.Branding · ${title} · ${mobile ? c.phoneView : c.desktopView}`} className="h-auto w-full" />
            </div>
          </div>
          <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <Link href={preview === 'company' ? exampleHref.split('/xizmatlar/')[0] || '/' : exampleHref} className="inline-flex min-h-11 items-center gap-2 pl-2 text-sm font-medium text-[#1D4ED8]">{c.visit}<ArrowUpRight size={16} aria-hidden /></Link>
            <div className="flex">
              <button type="button" aria-label={c.desktopView} aria-pressed={!mobile} onClick={() => setMobile(false)}
                className="grid size-11 place-items-center rounded-full text-gray-500 aria-pressed:bg-[#0A0B0E] aria-pressed:text-white"><Monitor size={19} /></button>
              <button type="button" aria-label={c.phoneView} aria-pressed={mobile} onClick={() => setMobile(true)}
                className="grid size-11 place-items-center rounded-full text-gray-500 aria-pressed:bg-[#0A0B0E] aria-pressed:text-white"><Smartphone size={19} /></button>
            </div>
          </figcaption>
        </figure>
            <div className="flex flex-col justify-between rounded-[28px] bg-white p-6 sm:p-10">
              <div>
                <h2 className="text-4xl font-medium leading-none tracking-tight sm:text-5xl">{title}</h2>
                <p className="mt-4 text-gray-600">{c.compare}</p>
              </div>
              <div className="mt-8">
                <div className="grid grid-cols-2 gap-3">
                  {(['company','landing'] as const).map(key => (
                    <button key={key} type="button" aria-pressed={preview === key} onClick={() => { setPreview(key); setChoice(null); }}
                      className="overflow-hidden rounded-2xl border-2 border-gray-100 p-1 text-left aria-pressed:border-[#2554FF]">
                      <Image unoptimized src={`/images/${key}1280.jpg`} width={1088} height={697} alt="" className="w-full rounded-xl" />
                      <span className="block px-2 py-3 text-sm font-medium">{key === 'company' ? c.corporate : c.landing}</span>
                    </button>
                  ))}
                </div>
                <p className="my-5 text-gray-600">{preview === 'company' ? c.corporateText : c.landingText}</p>
                <button type="button" onClick={() => request('example', c.cta, title)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#0A0B0E] px-5 py-3 font-medium text-white">{c.cta}<ArrowUpRight size={18} aria-hidden /></button>
              </div>
            </div>
          </div>}
          {filter !== 1 && <Concepts c={c} request={name => request('concept', c.cta, c.concept + ' · ' + name)} />}
        </section>
        <section className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="rounded-[28px] bg-white p-6 sm:p-10">
          <h2 id="website-goal" className="text-3xl font-bold tracking-tight sm:text-4xl">{c.question}</h2>
          <div role="group" aria-labelledby="website-goal" className="my-6 grid gap-3">
            {choices.map(([goal], index) => (
              <button key={goal} type="button" aria-pressed={index === choice} onClick={() => {
                  setChoice(index);
                  if (index < 2) setPreview(index === 0 ? 'landing' : 'company');
                }}
                className={cn('flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left font-medium',
                  index === choice ? 'border-[#2554FF] bg-white text-[#1D4ED8]' : 'border-gray-200 bg-white hover:border-[#2554FF]')}>
                <span className="flex items-center gap-3">
                  {index === 0 ? <PanelsTopLeft className="shrink-0" /> : index === 1 ? <Layers className="shrink-0" /> : <HelpCircle className="shrink-0" />}
                  {goal}
                </span>{index === choice && <Check aria-hidden className="shrink-0" />}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="border-t border-gray-200 pt-5">
            {selected ? (
              <>
                {choice !== 2 && <h3 className="text-xl font-semibold">{selected[1]}</h3>}
                <p className="mt-2 leading-relaxed text-gray-700">{selected[2]}</p>
                {selected[3] && <p className="mt-4 text-sm leading-loose"><strong className="block">{c.structure}</strong>{selected[3]}</p>}
                <button type="button" className="mt-3 min-h-11 font-semibold text-[#1D4ED8] underline underline-offset-4" onClick={() => request('selector', c.ask)}>{c.ask}</button>
              </>
            ) : <p className="leading-relaxed text-gray-600">{c.description} {c.note}</p>}
          </div>
        </div>
          <div>
            <p className="mb-4 text-xl font-semibold">{labels.consultation}</p>
            <Consultation {...form} position="hero" />
          </div>
        </section>
        <section className="py-14 lg:py-20">
          <h2 className="mb-9 text-4xl font-bold tracking-[-0.045em] sm:text-6xl">{c.process}</h2>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([heading, body], i) => (
              <li key={heading} className={cn('border-t-2 py-6 pr-4', i === 3 ? 'border-[#2554FF]' : 'border-black')}>
                <span aria-hidden className={cn('text-6xl tracking-tighter', i === 3 ? 'text-[#2554FF]' : 'text-zinc-400')}>0{i + 1}</span>
                <h3 className="mb-2 mt-10 text-2xl font-medium">{heading}</h3>
                <p className="leading-snug opacity-80">{body}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="mb-14 grid gap-6 lg:grid-cols-[2fr_3fr]">
          <h2 className="max-w-[14ch] text-4xl font-bold leading-none tracking-tight sm:text-5xl">{labels.faq}</h2>
          <div className="space-y-2">
            {[[c.cost,c.note],[c.start,c.startBody],[c.update,c.updateBody],[c.hosting,c.hostingBody]].map(([q,a], i) => (
              <details key={q} open={i === 0} className="group rounded-2xl bg-white px-6">
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-medium">{q}<Plus aria-hidden className="shrink-0 group-open:rotate-45" /></summary>
                <p className="pb-6 text-gray-600">{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="website-consultation" aria-labelledby="consultation-title"
          className="grid scroll-mt-24 scroll-mb-28 overflow-hidden rounded-3xl bg-white text-[#0A0B0E] lg:grid-cols-[46fr_54fr] lg:rounded-[36px]">
          <figure className="relative isolate h-48 overflow-hidden bg-[#2554FF] sm:h-64 lg:h-auto lg:min-h-[550px]">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_32%,color-mix(in_srgb,#2554FF_64%,white)_0%,#2554FF_48%,#1D4ED8_100%)]" />
            <svg aria-hidden viewBox="0 0 500 560" className="absolute left-[73%] top-[52%] h-[150%] overflow-visible -translate-x-1/2 -translate-y-1/2 lg:left-1/2 lg:h-full" fill="none">
              {[175,200,225,250,275,300].map(r => <circle key={r} cx="250" cy="265" r={r} stroke="white" strokeOpacity=".22" />)}
            </svg>
            <Image unoptimized src="/images/cms/founder-portrait.webp" alt="" width={1122} height={1402}
              className="absolute left-[74%] top-[-4%] h-[164%] w-auto max-w-none -translate-x-1/2 lg:left-1/2 lg:top-[-2%] lg:h-[123%]"
              style={{ maskImage: 'url(/images/founder-silhouette.svg)', maskSize: '100% 100%', maskRepeat: 'no-repeat' }} />
            <figcaption className="absolute inset-x-0 bottom-0 flex h-full flex-col justify-end lg:h-auto bg-gradient-to-r from-[#0A0B0E]/75 via-[#0A0B0E]/25 to-transparent p-5 pt-16 lg:bg-gradient-to-t lg:from-[#0A0B0E]/95 lg:via-[#0A0B0E]/50 text-white sm:p-8 sm:pt-24 lg:p-10 lg:pt-32">
              <strong className="block max-w-[10ch] text-2xl font-medium leading-none tracking-tight sm:max-w-none sm:text-3xl">{c.founderName}</strong>
              <span className="mt-2 block max-w-[46%] text-xs text-white/90 sm:max-w-none sm:text-sm">{c.founderRole}</span>
            </figcaption>
          </figure>
          <div className="my-auto px-5 py-7 sm:p-10 lg:p-[clamp(2.5rem,4vw,4.5rem)]">
            <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#1D4ED8]"><Clock3 aria-hidden size={18} />{labels.consultation}</p>
            <h2 id="consultation-title" className="max-w-[16ch] text-balance text-[clamp(2rem,4vw,3.75rem)] font-semibold leading-[1.03] tracking-[-0.05em]">{c.close}</h2>
            <p className="mb-7 mt-4 max-w-md leading-relaxed text-gray-600">{c.follow}</p>
            <Consultation {...form} position="final" />
          </div>
        </section>
      </div>
    </div>
  );
}
