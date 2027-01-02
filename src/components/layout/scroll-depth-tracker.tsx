'use client';
import { useEffect, useRef } from 'react';

const THRESHOLDS = [25, 50, 75, 90] as const;

export default function ScrollDepthTracker() {
  const reached = useRef(new Set<number>());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.round((window.scrollY / scrollable) * 100);
      const getGtag = () => (window as { gtag?: (...a: unknown[]) => void }).gtag;

      for (const t of THRESHOLDS) {
        if (pct >= t && !reached.current.has(t)) {
          reached.current.add(t);
          getGtag()?.('event', 'scroll_depth', { percent: t, event_category: 'engagement', non_interaction: true });
        }
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return null;
}
