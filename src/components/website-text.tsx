'use client';

import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import type { Locale } from '@/lib/base-dictionary';
import { applyText, type PublicEdits } from '@/lib/website-copy';
import { getSalesFlow } from '@/lib/sales-flow';
import { fillFacts } from '@/lib/company-facts';

const PublishedText = createContext<{ lang: Locale; edits: PublicEdits } | null>(null);

export function WebsiteText({ lang, edits, children }: {
  lang: Locale; edits: PublicEdits; children: ReactNode;
}) {
  const value = useMemo(() => ({ lang, edits }), [lang, edits]);
  return <PublishedText.Provider value={value}>{children}</PublishedText.Provider>;
}

export function usePublishedSection<T>(lang: string, section: string, content: T): T {
  const context = useContext(PublishedText);
  const changes = context?.lang === lang ? context.edits[section] : undefined;
  return useMemo(() => changes ? fillFacts(applyText(content, changes)) : content, [content, changes]);
}

export function useSalesFlow(lang: string) {
  return usePublishedSection(lang, 'salesFlow', getSalesFlow(lang));
}

export function useDictionaryLoader() {
  const context = useContext(PublishedText);
  return useCallback(async (lang: Locale) => {
    const { dictionaryFor } = await import('@/lib/base-dictionary');
    return dictionaryFor(lang, context?.lang === lang ? context.edits : undefined);
  }, [context]);
}
