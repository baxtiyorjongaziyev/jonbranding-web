import { describe, expect, it } from 'vitest';
import { fillServiceTokens, getServiceFact } from './localized-facts';
import { buildServiceFaqs } from '@/components/service-landing/localized-service-facts';
import uz from '@/locales/uz.json';
import ru from '@/locales/ru.json';
import en from '@/locales/en.json';
import zh from '@/locales/zh.json';

const DICTS = { uz, ru, en, zh } as const;

describe('xizmat sahifalari: narx manbadan, qo‘lda yozilmaydi', () => {
  for (const [lang, dict] of Object.entries(DICTS)) {
    for (const [page, id] of [['logoDesignPage', 'logo'], ['brandbookPage', 'brandbook'], ['corporateStylePage', 'visual-identity'], ['packagingPage', 'packaging'], ['namingPage', 'naming']] as const) {
      it(`${lang}/${page}: shablonlar to‘liq to‘ldiriladi`, () => {
        const p = (dict as any)[page];
        const currency = (dict as any).serviceFacts.currency;
        const texts: string[] = [
          p.metadata.title,
          p.metadata.description,
          p.metadata.keywords,
          p.facts.intro,
          ...p.facts.faqs.map((f: { a: string }) => f.a),
        ];
        const service = getServiceFact(lang, id);
        for (const t of texts) {
          // faqat tokenlar almashadi, atrofdagi matn saqlanadi
          const expected = t
            .replaceAll('{price}', service.price)
            .replaceAll('{duration}', service.duration ?? '')
            .replaceAll('{currency}', currency);
          const out = fillServiceTokens(t, lang, id, currency);
          expect(out).toBe(expected);
          expect(out.replaceAll('{includes}', '')).not.toMatch(/\{[a-z]+\}/);
        }
        // FAQ javoblari haqiqiy quruvchi orqali: {includes} tarkib bilan almashadi
        const faqs = buildServiceFaqs(lang as any, id, p.facts, (dict as any).serviceFacts);
        expect(faqs).toHaveLength(p.facts.faqs.length);
        for (const f of faqs) expect(f.a).not.toMatch(/\{[a-z]+\}/);
        const withIncludes = p.facts.faqs.findIndex((f: { a: string }) => f.a.includes('{includes}'));
        if (withIncludes >= 0) expect(faqs[withIncludes].a).toContain(service.deliverables[0]);
        // narx matnga faqat token orqali kiradi
        for (const t of texts) expect(t).not.toMatch(/\d\s?000\s?000/);
        expect(fillServiceTokens(p.metadata.title, lang, id, currency)).toContain(service.price);
      });
    }
  }
});
