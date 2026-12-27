'use client';

import { useEffect, useRef } from 'react';

/** Keep the server-rendered list readable even without motion or JavaScript. */
export function useRowReveal(distance: number, staggerMs: number) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list || !window.IntersectionObserver || !list.animate || !window.matchMedia) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    const animations: Animation[] = [];
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (list.contains(document.activeElement) || reduced.matches) return;

      Array.from(list.children).forEach((row, index) => {
        animations.push(row.animate(
          [{ opacity: 0, transform: `translateY(${distance}px)` }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 500, delay: index * staggerMs, easing: 'cubic-bezier(0.33, 1, 0.68, 1)', fill: 'backwards' },
        ));
      });
    });
    observer.observe(list);

    // A keyboard user should never have to wait for a focused link to fade in.
    const finish = () => {
      observer.disconnect();
      for (const animation of animations) animation.cancel();
    };
    list.addEventListener('focusin', finish);
    reduced.addEventListener('change', finish);
    return () => {
      finish();
      list.removeEventListener('focusin', finish);
      reduced.removeEventListener('change', finish);
    };
  }, [distance, staggerMs]);

  return ref;
}
