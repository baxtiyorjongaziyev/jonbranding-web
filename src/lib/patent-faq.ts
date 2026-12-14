import type { Locale } from '@/lib/dictionaries';
import { getSalesContent } from '@/lib/sales-content';
import { certificateDays, PATENT_CERTIFICATES } from '@/lib/patent-certificates';

export type Faq = { q: string; a: string };

/**
 * Matndagi {check}, {standard}, {express}, {addon}, {checkDuration}, {standardDuration}, {expressDuration},
 * {count}, {fastest} belgilarini narxlar manbasi va guvohnomalar ro'yxatidan to'ldiradi.
 */
export function fillPatentTokens(lang: Locale, text: string): string {
  const services = getSalesContent(lang).serviceGroups.flatMap((g) => g.items);
  const find = (id: string) => services.find((sv) => sv.id === id);
  const check = find('trademark-search');
  const standard = find('trademark-standard');
  const express = find('trademark-express');
  const values: Record<string, string> = {
    check: check?.price ?? '',
    addon: check?.addon?.price ?? '',
    standard: standard?.price ?? '',
    express: express?.price ?? '',
    checkDuration: check?.duration ?? '',
    standardDuration: standard?.duration ?? '',
    expressDuration: express?.duration ?? '',
    count: String(PATENT_CERTIFICATES.length),
    fastest: String(Math.min(...PATENT_CERTIFICATES.map(certificateDays))),
  };
  return text.replace(/\{(\w+)\}/g, (m, key: string) => values[key] ?? m);
}

/** Savol-javob matnidagi belgilarni to'ldiradi. */
export function patentFaqs(lang: Locale, items: Faq[]): Faq[] {
  return items.map((f) => ({ q: fillPatentTokens(lang, f.q), a: fillPatentTokens(lang, f.a) }));
}
