'use client';

import { animate } from 'framer-motion/dom/mini';
import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';

// Only animate a new client-side navigation. An initial document, including
// its first hydration, always paints in its final position.
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function Template({ children }: { children: ReactNode }) {
  const transitioning = useRef(useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot));
  const page = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = page.current;
    if (!transitioning.current || !element?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const transition = animate(element, {
      opacity: [0, 1],
      transform: ['translateY(6px)', 'none'],
    }, { duration: 0.22, ease: [0.22, 1, 0.36, 1] });
    return () => transition.cancel();
  }, []);

  return <div ref={page}>{children}</div>;
}
