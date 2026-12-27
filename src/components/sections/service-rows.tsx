'use client';

import type { ReactNode } from 'react';
import { useRowReveal } from '@/hooks/use-row-reveal';

export default function ServiceRows({ children }: { children: ReactNode }) {
  const listRef = useRowReveal(24, 80);
  return <div ref={listRef} className="border-t border-[var(--at-ink)]">{children}</div>;
}
