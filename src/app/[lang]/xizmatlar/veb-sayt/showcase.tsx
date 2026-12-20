'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu, Pause, Play, ShoppingBag, X, Maximize2, Smartphone, Monitor } from 'lucide-react';
import type uz from '@/locales/uz.json';
import { cn } from '@/lib/utils';
import styles from './studio.module.css';

type Copy = typeof uz.websiteDevelopment;
const projects = ['arfadel', 'company', 'diletta', 'landing'] as const;
type Project = typeof projects[number];

function Screen({ project, c, phone = false, eager = false }: {
  project: Project; c: Copy; phone?: boolean; eager?: boolean;
}) {
  const live = project === 'company' || project === 'landing';
  const perfume = project === 'arfadel';
  if (live) return (
    <Image unoptimized src={`/images/${project}${phone ? 390 : 1280}.jpg`} alt="" fill priority={eager} className="object-cover object-top" />
  );
  return (
    <div className={cn(styles.concept, phone && styles.compact)}>
      <Image unoptimized src={`/images/cms/${perfume ? 'arfadel-cover' : 'diletta-fashion'}.webp`}
        fill alt="" loading={eager ? 'eager' : 'lazy'} className={cn('object-cover', !perfume && 'object-left')} />
      <div className={styles.shade} />
      <div className={styles.mast}><Menu size="1em" />{perfume ? 'ARFADEL' : 'DILETTA'}<ShoppingBag size="1em" /></div>
      <div className={styles.editorial}>
        <div>{perfume ? c.fragrance : c.collection}</div>
        <small>{c.look} ↗</small>
      </div>
    </div>
  );
}

function Devices({ project, copy, reduced }: { project: Project; copy: Copy; reduced: boolean }) {
  return (
    <motion.div key={project} className={styles.rig} aria-hidden
      initial={reduced ? false : { opacity: 0.75, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, ease: 'easeOut' }}>
      <div className={styles.computer}>
        <div className={styles.lid}>
          <div className={styles.display}><Screen project={project} c={copy} eager /></div>
        </div>
        <div className={styles.base} />
      </div>
      <div className={styles.phone}>
        <div className={styles.glass}><Screen project={project} c={copy} phone eager /></div>
      </div>
    </motion.div>
  );
}

export function StudioHero({ c, onContact }: { c: Copy; onContact: () => void }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hover, setHover] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    if (!window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener?.('change', sync);
    return () => query.removeEventListener?.('change', sync);
  }, []);
  const [visible, setVisible] = useState(true);
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!hero.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);
  const active = playing && !reduced && visible;
  useEffect(() => {
    if (!active || hover) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(n => (n + 1) % projects.length);
    }, 6400);
    return () => window.clearInterval(timer);
  }, [active, hover]);
  function select(n: number) {
    setPlaying(false);
    setIndex((n + projects.length) % projects.length);
  }
  const project = projects[index];
  const captions = ['Arfadel · ' + c.concept, c.home, 'Diletta · ' + c.concept, c.logo];
  return (
    <section ref={hero} className={styles.hero} data-design={project}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 className={styles.tag}><span />{c.title}</h1>
          <p className={styles.headline}>{c.hero} <strong>{c.sell}</strong></p>
          <p className={styles.sub}>{c.subhead}</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={styles.primary} onClick={onContact}>{c.ask}<ArrowUpRight size={19} aria-hidden /></button>
            <a className={styles.secondary} href="#website-examples">{c.browse}</a>
          </div>
        </div>
        <div className={styles.stage} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          <div aria-hidden className={styles.orbit} />
          <Devices project={project} copy={c} reduced={reduced} />
          <svg className={styles.pointer} aria-hidden viewBox="0 0 140 160" fill="none">
            <defs>
              <linearGradient id="cursor-metal" x1="0" y1="0" x2="1" y2="0.65">
                <stop stopColor="white"/><stop offset=".34" stopColor="#D1D5DB"/>
                <stop offset=".54" stopColor="white"/><stop offset=".88" stopColor="#6B7280"/><stop offset="1" stopColor="white"/>
              </linearGradient>
            </defs>
            <path d="M21 19L122 92L76 99L48 139Z" fill="#2554FF" stroke="#1D4ED8" strokeWidth="10" strokeLinejoin="round"/>
            <path d="M17 10L118 83L71 90L44 130Z" fill="url(#cursor-metal)" stroke="white" strokeWidth="3" strokeLinejoin="round"/>
            <path d="M17 10L71 90L44 130Z" fill="#0A0B0E" opacity=".2"/>
          </svg>
          <div className={styles.transport}>
            <div className="flex min-w-0 items-center gap-3">
              <span className="whitespace-nowrap text-xs tabular-nums opacity-80">0{index+1} / 04</span>
              <span className="min-w-0 text-xs font-medium sm:text-sm">{captions[index]}</span>
            </div>
            <div className="flex shrink-0">
              <button type="button" aria-label={c.previous} onClick={() => select(index - 1)}><ArrowLeft size={18} /></button>
              {!reduced && <button type="button" aria-label={playing ? c.pause : c.play} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={15} /> : <Play size={15} />}</button>}
              <button type="button" aria-label={c.next} onClick={() => select(index + 1)}><ArrowRight size={18} /></button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Concepts({ c, request }: { c: Copy; request: (name: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<'arfadel' | 'diletta'>('arfadel');
  const [mobile, setMobile] = useState(false);
  const selectedName = current === 'arfadel' ? 'Arfadel' : 'Diletta';
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      {(['arfadel', 'diletta'] as const).map(project => {
        const name = project === 'arfadel' ? 'Arfadel' : 'Diletta';
        return (
          <article key={project} className="overflow-hidden rounded-[28px] bg-white">
            <button type="button" aria-label={c.expand + ' · ' + name}
              onClick={() => { setCurrent(project); setMobile(false); dialog.current?.showModal(); }}
              className={cn('group block w-full text-left', styles.art, project === 'arfadel' ? styles.sand : styles.silk)}>
              <div className={styles.poster}><Screen project={project} c={c} /></div>
              <div className={styles.handset}><div className={styles.glass}><Screen project={project} c={c} phone /></div></div>
              <span className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-black/70 text-white group-hover:bg-[#2554FF]"><Maximize2 size={17} aria-hidden /></span>
            </button>
            <div className="flex items-center justify-between gap-3 p-6">
              <div>
                <p className="text-sm text-gray-600">{c.concept} · {project === 'arfadel' ? c.scent : c.fashion}</p>
                <h3 className="mt-1 text-3xl font-semibold tracking-tight">{name}</h3>
              </div>
              <button className="grid size-12 shrink-0 place-items-center rounded-full bg-[#0A0B0E] text-white hover:bg-[#2554FF]" type="button"
                aria-label={c.cta + ' · ' + name} onClick={() => request(name)}><ArrowUpRight aria-hidden /></button>
            </div>
          </article>
        );
      })}
      <dialog ref={dialog} className={styles.dialog} aria-label={c.concept}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-sm text-gray-600">{c.concept}</p><h3 className="text-2xl font-semibold">{selectedName}</h3></div>
            <button type="button" className="grid size-11 place-items-center rounded-full bg-gray-100" aria-label={c.dismiss} onClick={() => dialog.current?.close()}><X /></button>
          </div>
          <div className="grid place-items-center rounded-xl bg-zinc-100 p-2">
            <div className={cn('relative overflow-hidden rounded-lg', mobile ? 'aspect-[1/2] h-[min(50dvh,530px)] max-w-full' : 'aspect-[1.6] w-full max-w-[82dvh]')}>
              <Screen project={current} c={c} phone={mobile} />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button type="button" aria-pressed={!mobile} aria-label={c.desktopView} onClick={() => setMobile(false)} className={styles.toggle}><Monitor size={20} /></button>
              <button type="button" aria-pressed={mobile} aria-label={c.phoneView} onClick={() => setMobile(true)} className={styles.toggle}><Smartphone size={20} /></button>
            </div>
            <button type="button" className={styles.primary} onClick={() => { dialog.current?.close(); request(selectedName); }}>{c.cta}<ArrowUpRight size={18} /></button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
