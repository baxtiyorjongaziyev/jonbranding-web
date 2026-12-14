import { describe, expect, it } from 'vitest';
import { getDictionary, type Locale } from './dictionaries';
import { fillPatentTokens, patentFaqs } from './patent-faq';

describe('patent kalkulyatori savol-javoblari', () => {
  it.each(['uz', 'ru', 'en', 'zh'] as Locale[])('%s: barcha belgilar to‘ldiriladi', async (lang) => {
    const items = (await getDictionary(lang)).patentCalculatorPage.faq.items;
    const faqs = patentFaqs(lang, items);
    expect(faqs).toHaveLength(6);
    for (const f of faqs) {
      expect(f.a).not.toMatch(/\{\w+\}/);
    }
    expect(faqs[0].a).toContain('880 000');
  });
});

describe('patent xizmati sahifasi (patentPage): narx qo‘lda yozilmaydi', () => {
  it.each(['uz', 'ru', 'en', 'zh'] as Locale[])('%s: belgilar to‘ldiriladi, narx faqat manbadan', async (lang) => {
    const page = (await getDictionary(lang)).patentPage;
    const texts: string[] = [
      page.metadata.title,
      page.metadata.description,
      page.metadata.keywords,
      ...(page.faqs ?? []).flatMap((f: { q: string; a: string }) => [f.q, f.a]),
      ...(page.process ?? []).map((s: { time?: string }) => s.time ?? ''),
      page.hero?.note ?? '',
    ];
    for (const t of texts) {
      expect(fillPatentTokens(lang, t)).not.toMatch(/\{\w+\}/);
      expect(t).not.toMatch(/\d\s?000\s?000/);
    }
    const desc = fillPatentTokens(lang, page.metadata.description);
    expect(desc).toContain('880 000');
    expect(desc).toContain('5 000 000');
    if (lang !== 'uz') expect(page.faqs).toHaveLength(8);
  });
});
