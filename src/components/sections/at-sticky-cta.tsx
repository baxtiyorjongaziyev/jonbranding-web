'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, useScroll, useMotionValue, useMotionValueEvent } from 'framer-motion';

import { getSalesFlow } from '@/lib/sales-flow';

interface Props { onOpen: () => void; lang?: string; }

export default function AtStickyCta({ onOpen, lang = 'uz' }: Props) {
  const [show, setShow] = useState(false);
  const flow = getSalesFlow(lang);
  const { scrollY } = useScroll();
  const panelRef = useRef<HTMLDivElement>(null);
  const left = useMotionValue('50%');

  const handleScroll = useCallback((y: number) => {
    if (typeof window === 'undefined') return;
    const h = window.innerHeight;
    setShow(y > h * 0.6);
    const wordmark = document.querySelector<HTMLImageElement>('[data-footer-wordmark]');
    const bounds = wordmark?.getBoundingClientRect();
    // Existing SVG O center x: (355.9125 - 85) / 560.
    if (bounds && bounds.top < h) {
      left.set(`${bounds.left + bounds.width * (270.9125 / 560)}px`);
    } else {
      left.set('50%');
    }
  }, [left]);

  useMotionValueEvent(scrollY, "change", handleScroll);

  useEffect(() => {
    const onResize = () => handleScroll(window.scrollY);
    onResize();
    const frame = document.querySelector<HTMLElement>('[data-footer-wordmark-frame]');
    const panel = panelRef.current;
    const updateFooterEnd = () => {
      const height = panel?.offsetHeight;
      if (height) {
        frame?.style.setProperty('--footer-cta-half-height', `${height / 2}px`);
      }
    };
    const observer = new ResizeObserver(updateFooterEnd);
    if (panel) observer.observe(panel);
    updateFooterEnd();
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      observer.disconnect();
      frame?.style.removeProperty('--footer-cta-half-height');
      window.removeEventListener('resize', onResize);
    };
  }, [handleScroll]);

  const v = { num: '20', text: flow.consultation, cta: flow.cta };

  return (
    <motion.div ref={panelRef} data-sticky-audit="" aria-hidden={!show} inert={!show ? true : undefined} className="hidden md:block fixed bottom-[calc(env(safe-area-inset-bottom)+4rem)] z-40 transition-[transform,opacity] duration-300 motion-reduce:transition-none" style={{ left, transform: `translateX(-50%) translateY(${show ? '0' : '80px'})`, opacity: show ? 1 : 0, pointerEvents: show ? 'auto' : 'none' }}>
      <div className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3 rounded-full shadow-2xl max-w-[90vw] sm:max-w-none" style={{ background: 'var(--at-ink)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 50px -10px rgba(14,16,21,0.5)' }}>
        <span className="text-xs font-semibold shrink-0" style={{ fontFamily: 'var(--font-mono)', color: 'var(--at-accent)', letterSpacing: '0.06em' }}>{v.num}</span>
        <span className="text-[11px] sm:text-sm line-clamp-1 truncate flex-1 min-w-[100px]" style={{ color: 'rgba(244,241,232,.7)' }}>{v.text}</span>
        <button onClick={onOpen} tabIndex={show ? 0 : -1} className="relative min-h-11 overflow-hidden font-semibold text-xs sm:text-sm rounded-full px-4 py-2 transition-opacity duration-200 hover:opacity-90 group shrink-0" style={{ background: 'var(--at-accent)', color: '#fff', whiteSpace: 'nowrap' }}>
          <span className="relative z-10">{v.cta}</span>
          <span aria-hidden="true" className="absolute inset-0 rounded-full motion-safe:animate-ping opacity-20" style={{ background: 'var(--at-accent)' }}></span>
        </button>
      </div>
    </motion.div>
  );
}
