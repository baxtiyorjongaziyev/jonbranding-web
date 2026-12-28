import { describe, expect, it } from 'vitest';
import type { ServicePageContent } from '@/components/service-landing/types';
import { staticTestimonials, staticTestimonialsEn, staticTestimonialsRu, staticTestimonialsZh } from '@/lib/static-data';
import { getServicePage, SERVICE_PAGE_KEYS } from './index';

const LOCALIZED_LANGS = ['ru', 'en', 'zh'] as const;

const QUOTES_BY_LANG = {
  uz: staticTestimonials,
  ru: staticTestimonialsRu,
  en: staticTestimonialsEn,
  zh: staticTestimonialsZh,
} as const;

/** Barcha ko'rinadigan matnlar — bo'sh satr yoki qolib ketgan token bo'lmasligi uchun. */
function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectStrings(item, out);
  }
  return out;
}

describe('xizmat sahifalari i18n: 6 xizmat × 3 til parity', () => {
  for (const key of SERVICE_PAGE_KEYS) {
    it(`${key}: uz manba barcha tillar bilan tuzilishda mos`, () => {
      const uz = getServicePage('uz', key);

      for (const lang of LOCALIZED_LANGS) {
        const page = getServicePage(lang, key);

        // Manba va narx/muddat meta — barcha tillarda bir xil.
        expect(page.source).toBe(uz.source);
        expect(page.serviceKey).toBe(uz.serviceKey);
        expect(page.price).toBe(uz.price);
        expect(page.priceValue).toBe(uz.priceValue);
        expect(page.priceFrom ?? false).toBe(uz.priceFrom ?? false);
        expect(Boolean(page.duration)).toBe(Boolean(uz.duration));

        // Massiv uzunliklari va ixtiyoriy maydonlar aynan saqlanadi.
        expect(page.problem.pains).toHaveLength(uz.problem.pains.length);
        expect(page.whatIs.paragraphs).toHaveLength(uz.whatIs.paragraphs.length);
        expect(page.whatIs.isNot).toHaveLength(uz.whatIs.isNot.length);
        expect(page.deliverables.items).toHaveLength(uz.deliverables.items.length);
        expect(page.process.steps).toHaveLength(uz.process.steps.length);
        expect(page.audience.fit).toHaveLength(uz.audience.fit.length);
        expect(page.audience.notFit).toHaveLength(uz.audience.notFit.length);
        expect(page.guarantees).toHaveLength(uz.guarantees.length);
        expect(page.related ?? []).toHaveLength((uz.related ?? []).length);
        expect(page.faqs).toHaveLength(uz.faqs.length);
        expect(page.proof?.quotes ?? []).toHaveLength(uz.proof?.quotes?.length ?? 0);

        page.deliverables.items.forEach((item, index) => {
          expect(item.details).toHaveLength(uz.deliverables.items[index].details.length);
          expect(Boolean(item.result)).toBe(Boolean(uz.deliverables.items[index].result));
        });
        page.process.steps.forEach((step, index) => {
          expect(Boolean(step.time)).toBe(Boolean(uz.process.steps[index].time));
        });
        (page.related ?? []).forEach((item, index) => {
          expect(item.href).toBe(uz.related![index].href);
        });

        // Bo'sh satr yoki tarjima qilinmagan `{token}` qolmasin.
        const strings = collectStrings(page);
        for (const text of strings) {
          expect(text.trim().length).toBeGreaterThan(0);
          expect(text).not.toMatch(/\{[a-z]+\}/);
        }
      }
    });

    it(`${key}: sharhlar til bo'yicha static-data bilan aynan mos`, () => {
      for (const lang of LOCALIZED_LANGS) {
        const page = getServicePage(lang, key);
        for (const quote of page.proof?.quotes ?? []) {
          const source = QUOTES_BY_LANG[lang].find((t) => t.company === quote.company);
          expect(source, `${lang}/${key}: ${quote.company} static-data da topilmadi`).toBeDefined();
          expect(quote.quote).toBe(source!.quote);
          expect(quote.name).toBe(source!.name);
        }
      }
    });
  }

  it.each(['uz', ...LOCALIZED_LANGS] as const)('keeps the Den Aroma video caption out of customer quotes in %s', (lang) => {
    const proof = getServicePage(lang, 'packaging').proof;
    expect(proof?.chips).toContain('Den Aroma');
    expect(proof?.quotes?.some((quote) => quote.company.includes('Den Aroma'))).toBe(false);
    expect(proof?.quotes?.some((quote) => quote.company.includes('Sadiya'))).toBe(true);
  });

  it('noma’lum til o‘zbekcha manbaga qaytadi', () => {
    for (const key of SERVICE_PAGE_KEYS) {
      expect(getServicePage('de', key)).toBe(getServicePage('uz', key));
    }
  });

  it('uz neyming sahifasida 8 ta savol (2 tasi dictionary dan) bor', () => {
    expect(getServicePage('uz', 'naming').faqs).toHaveLength(8);
    for (const lang of LOCALIZED_LANGS) {
      expect(getServicePage(lang, 'naming').faqs).toHaveLength(8);
    }
  });

  it('til bo‘yicha matnlar haqiqatan tarjima qilingan (uz nusxasi emas)', () => {
    const checks: Record<(typeof LOCALIZED_LANGS)[number], RegExp> = {
      ru: /[А-Яа-яЁё]/,
      en: /[A-Za-z]/,
      zh: /[\u4e00-\u9fff]/,
    };
    for (const key of SERVICE_PAGE_KEYS) {
      const uz = getServicePage('uz', key) as ServicePageContent;
      for (const lang of LOCALIZED_LANGS) {
        const page = getServicePage(lang, key);
        expect(page.hero.title).not.toBe(uz.hero.title);
        expect(page.hero.title).toMatch(checks[lang]);
        expect(page.faqs[0].q).not.toBe(uz.faqs[0].q);
      }
    }
  });
});
