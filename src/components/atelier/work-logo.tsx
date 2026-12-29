'use client';

import Image from 'next/image';
import { useEffect, useRef, type FC } from 'react';
import { logoLayout, type LogoMotion, type LogoAnimation, type LogoLayout } from '@/lib/work-logos';
import styles from './work-logo.module.css';

const entrances: Record<LogoMotion, [string, string]> = {
  roll: ['translateX(-28%) rotate(-12deg)', 'translateX(-8%)'],
  rise: ['translateY(12%)', 'translateY(23%) scale(.84)'],
  lift: ['translateY(16%) scale(.82)', 'translateY(12%)'],
  turn: ['rotate(-46deg) scale(.72)', 'translateX(-9%)'],
  fold: ['translateX(-12%) rotate(-9deg)', 'translateX(12%)'],
  sweep: ['translateX(-18%)', 'translateX(-12%)'],
  scan: ['translateY(-24%)', 'translateX(9%)'],
  bloom: ['scale(.60) rotate(-23deg)', 'translateY(17%)'],
  pages: ['translateX(12%) rotate(9deg)', 'translateX(-12%) rotate(-9deg)'],
  'bloom-x': ['scale(.60) rotate(-35deg)', 'translateX(12%)'],
  'lift-x': ['translateY(19%)', 'translateX(10%)'],
};

const Mark: FC<{ slug: string; art: LogoLayout }> = ({ slug, art }) => {
  const { src, viewport: [x, y, width, height], ratio, motion, division, background } = art;
  const stage = useRef<HTMLSpanElement>(null);
  const stacked = motion === 'lift' || motion === 'rise' || motion === 'bloom';

  useEffect(() => {
    const layer = stage.current;
    const card = layer?.closest<HTMLElement>('[data-project], [data-work-card]');
    if (!layer || !card || !layer.animate || !window.IntersectionObserver || !window.matchMedia) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const parts = Array.from(layer.querySelectorAll<HTMLElement>('[data-piece]'));
    const images = Array.from(layer.querySelectorAll('img'));
    let visible = false;
    let played = false;
    let animations: Animation[] = [];

    function stop() {
      animations.forEach((animation) => animation.cancel());
      animations = [];
    }

    function play() {
      if (!layer || !visible || document.hidden || reduce.matches ||
          images.some((img) => !img.complete || img.naturalWidth === 0) ||
          animations.some((animation) => animation.playState === 'running')) return;

      played = true;
      stop();
      animations.push(layer.animate([
        { opacity: 0 }, { opacity: 1, offset: .13 },
        { opacity: 1, offset: .78 }, { opacity: 0 },
      ], { duration: 2350, easing: 'linear' }));
      parts.forEach((part, i) => {
        animations.push(part.animate([
          { transform: entrances[motion][i], opacity: 0 },
          { transform: 'none', opacity: 1 },
        ], {
          duration: 700, fill: 'backwards', easing: 'cubic-bezier(.18,.8,.22,1)',
          delay: 90 + i * (motion === 'pages' ? 30 : 160),
        }));
      });
    }

    function startOnce() {
      if (!played) play();
    }
    function preferenceChanged() {
      if (reduce.matches || document.hidden) stop();
      else startOnce();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .38;
      if (visible) startOnce();
      else if (!entry.isIntersecting) stop();
    }, { threshold: [0, .38] });

    observer.observe(layer);
    images.forEach((image) => image.addEventListener('load', startOnce));
    card.addEventListener('pointerenter', play);
    card.addEventListener('focusin', play);
    reduce.addEventListener('change', preferenceChanged);
    document.addEventListener('visibilitychange', preferenceChanged);
    return () => {
      stop();
      observer.disconnect();
      images.forEach((image) => image.removeEventListener('load', startOnce));
      card.removeEventListener('pointerenter', play);
      card.removeEventListener('focusin', play);
      reduce.removeEventListener('change', preferenceChanged);
      document.removeEventListener('visibilitychange', preferenceChanged);
    };
  }, [motion]);

  return (
    <span ref={stage} aria-hidden="true" className={styles.stage} data-logo={slug} style={{ backgroundColor: background }}>
      <span className={styles.lockup} style={{ aspectRatio: ratio, maxWidth: `${ratio * 54}cqh` }}>
        {[0, 1].map((index) => {
          const start = index === 0 ? 0 : division;
          const end = index === 0 ? 100 - division : 0;
          const mask = stacked ? `inset(${start}% 0 ${end}% 0)` : `inset(0 ${end}% 0 ${start}%)`;
          return (
            <span
              className={styles.piece} key={index} data-piece={index}
              style={{
                clipPath: mask,
                transformOrigin: stacked ? `50% ${(100 + start - end) / 2}%` : `${(100 + start - end) / 2}% 50%`,
              }}
            >
              <span className={styles.art} style={{
                left: `${-100 * x / width}%`, top: `${-100 * y / height}%`,
                width: `${10000 / width}%`, height: `${10000 / height}%`,
              }}>
                <Image alt="" fill unoptimized loading="lazy" src={src} />
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
};

export function WorkLogoMotion({ slug, settings }: { slug: string; settings?: LogoAnimation }) {
  const art = logoLayout(slug, settings);
  return art ? <Mark key={slug} slug={slug} art={art} /> : null;
}
