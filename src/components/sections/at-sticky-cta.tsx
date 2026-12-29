'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, useScroll, useMotionValue, useMotionValueEvent } from 'framer-motion';

import { ArrowUpRight } from 'lucide-react';
import { useSalesFlow } from '@/components/website-text';

interface Props { onOpen: () => void; lang?: string; }

export default function AtStickyCta({ onOpen, lang = 'uz' }: Props) {
  const [show, setShow] = useState(false);
  const flow = useSalesFlow(lang);
  const { scrollY } = useScroll();
  const panelRef = useRef<HTMLDivElement>(null);
  const left = useMotionValue('50%');

  const handleScroll = useCallback((y: number) => {
    if (typeof window === 'undefined') return;
    const h = window.innerHeight;
    const wordmark = document.querySelector<HTMLImageElement>('[data-footer-wordmark]');
    const bounds = wordmark?.getBoundingClientRect();
    setShow(y > h * 0.6 && !!bounds && bounds.top < h);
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

  return (
    <motion.div ref={panelRef} data-sticky-audit="" aria-hidden={!show} inert={!show ? true : undefined} className="hidden md:block fixed bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] z-40 transition-[transform,opacity] duration-300 motion-reduce:transition-none" style={{ left, transform: `translateX(-50%) translateY(${show ? '0' : '80px'})`, opacity: show ? 1 : 0, pointerEvents: show ? 'auto' : 'none' }}>
      <button
        type="button"
        onClick={onOpen}
        tabIndex={show ? 0 : -1}
        className="inline-flex min-h-12 items-center gap-3 whitespace-nowrap rounded-md bg-[var(--at-ink)] px-5 text-sm font-semibold text-white shadow-md hover:bg-[var(--at-accent)]"
      >
        {flow.cta} <ArrowUpRight size={17} aria-hidden="true" />
      </button>
    </motion.div>
  );
}
