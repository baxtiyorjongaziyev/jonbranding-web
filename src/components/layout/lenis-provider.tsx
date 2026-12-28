'use client';

import { MotionConfig } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';

// Touch scrolling is native. Mount the root controller alongside the page so
// connecting a mouse or changing motion preferences never remounts the content.
function SmoothWheel() {
  const [Controller, setController] = useState<typeof import('lenis/react').ReactLenis>();
  useEffect(() => {
    const media = window.matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
    let active = true;
    const update = () => {
      if (!media.matches) {
        setController(undefined);
        return;
      }
      import('lenis/react').then(({ ReactLenis }) => {
        if (active && media.matches) setController(() => ReactLenis);
      }).catch(() => { /* Native scrolling remains available offline. */ });
    };
    media.addEventListener('change', update);
    update();
    return () => {
      active = false;
      media.removeEventListener('change', update);
    };
  }, []);
  if (!Controller) return null;
  return (
    <Controller root options={{
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    }} />
  );
}

export function LenisProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <SmoothWheel />
    </MotionConfig>
  );
}
