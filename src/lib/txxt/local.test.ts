import { describe, expect, it } from 'vitest';
import items from '@/data/txxt-items.json';
import { localRecommendation, normalizeWord } from './local';
import { classTitle } from './recommend';
import type { TxxtItems } from './recommend';

const data = items as unknown as TxxtItems;
const main = (industry: string) => localRecommendation(industry, data).filter((c) => c.role === 'asosiy').map((c) => c.number);

describe('normalizeWord', () => {
  it('lotin va kirill yozuvi bir xil shaklga keladi', () => {
    expect(normalizeWord('parfumeriya')).toBe(normalizeWord('parfyumeriya'));
    expect(normalizeWord('parfumeriya')).toBe(normalizeWord('парфюмерия'));
  });
});

describe('localRecommendation', () => {
  it('"parfumeriya" — 3-sinf asosiy, 35-sinf yordamchi', () => {
    const result = localRecommendation('parfumeriya', data);
    expect(result[0]).toMatchObject({ number: 3, role: 'asosiy' });
    expect(result.find((c) => c.number === 35)?.role).toBe('yordamchi');
  });
  it('ruscha va kirill matnni ham tushunadi', () => {
    expect(main('духи')).toContain(3);
    expect(main('Одежда и обувь магазин')).toContain(25);
  });
  it('umumiy so\'zlar sinfni chalg\'itmaydi', () => {
    expect(main('kiyim ishlab chiqarish')).toEqual([25]);
    expect(main('qurilish kompaniyasi')).toContain(37);
    expect(main('qurilish kompaniyasi')).not.toContain(35);
  });
  it('qisqa so\'z faqat aynan o\'zi bilan solishtiriladi', () => expect(main('non')).toEqual([30]));
  it('kafe — 43-sinf', () => expect(main('kafe')).toEqual([43]));
  it('to\'liq so\'z avval: "klinika" ruscha "клинки"ga (8-sinf) tushmaydi', () => expect(main('klinika')).toEqual([44]));
  it('qo\'shimchali so\'z ham o\'zagi bilan topiladi: "пошив одежды" — 25-sinf', () => expect(main('пошив одежды')).toContain(25));
  it('tovarlar ro\'yxatida to\'liq so\'z avval: "telefon" — telefonlar, "teleskop" emas', () => {
    const found = localRecommendation('telefon', data).find((c) => c.number === 9)?.items ?? [];
    expect(found.some((item) => /teleskop|televizor|teletayp/i.test(item.name))).toBe(false);
  });
  it('boshqa asosiy sinf talab qilsa, qo\'shimcha sinf yordamchiga ko\'tariladi', () => {
    const result = localRecommendation("ta'lim va dasturlash", data);
    expect(result.find((c) => c.number === 9)?.role).toBe('yordamchi');
    expect(localRecommendation('elektronika va kiyim', data).find((c) => c.number === 35)?.role).toBe('yordamchi');
  });
  it('sabab matni bo\'sh — sahifa uni locale\'dan oladi', () =>
    expect(localRecommendation('parfumeriya', data).every((c) => c.reason === '')).toBe(true));
  it('ma\'nosiz matnga bo\'sh javob', () => expect(localRecommendation('xyz qwerty', data)).toEqual([]));
  it('faqat ro\'yxatdagi tovarlar va 1–45 sinflar, ko\'pi bilan 8 ta', () => {
    for (const industry of ['parfumeriya va kosmetika do\'koni', 'IT kompaniya dasturlash', 'kiyim-kechak savdosi']) {
      const result = localRecommendation(industry, data);
      expect(result.length).toBeLessThanOrEqual(8);
      for (const entry of result) {
        expect(entry.number).toBeGreaterThanOrEqual(1);
        expect(entry.number).toBeLessThanOrEqual(45);
        const positions = new Set(data[String(entry.number)].map((item) => item[0]));
        for (const item of entry.items) expect(positions.has(item.position)).toBe(true);
      }
    }
  });
  it('ruscha so\'rovda ruscha nomlar', () => {
    const [first] = localRecommendation('parfumeriya', data, 'ru');
    expect(first.items.every((item) => /[а-я]/i.test(item.name))).toBe(true);
  });
});

describe('soha kalit so\'zlari', () => {
  it('stomatologiya — 44-sinf asosiy', () => {
    expect(main('stomatologiya')).toContain(44);
    expect(main('стоматология')).toContain(44);
  });
  it('internet do\'kon — 35-sinf', () => {
    expect(main("internet do'kon")).toContain(35);
  });
  it('dorixona — 5-sinf', () => {
    expect(main('dorixona')).toContain(5);
  });
  it('avtoservis va turizm', () => {
    expect(main('автосервис')).toContain(37);
    expect(main('туристическое агентство')).toContain(39);
  });
  it('soha so\'zi mahsulotni siqib chiqarmaydi', () => {
    expect(main('стоматологические инструменты')).toEqual(expect.arrayContaining([10, 44]));
    expect(main('туристическая одежда')).toEqual(expect.arrayContaining([25, 39]));
    expect(main('turistik kiyim')).toEqual(expect.arrayContaining([25, 39]));
  });
  it('ruscha sinf nomi', () => {
    expect(classTitle(25, 'ru')).toMatch(/Одежда/);
    expect(classTitle(25, 'uz')).not.toMatch(/Одежда/);
    expect(localRecommendation('стоматология', data, 'ru')[0].title).toMatch(/[а-я]/i);
  });
});
