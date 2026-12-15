import { describe, expect, it } from 'vitest';
import items from '@/data/txxt-items.json';
import {
  CLASS_TITLES,
  RELATED_CLASSES,
  parseCandidates,
  relatedCandidates,
  searchItems,
  validateRecommendation,
  type TxxtItem,
  type TxxtItems,
} from './recommend';

const data = items as unknown as TxxtItems;

describe('TXXT ma\'lumoti', () => {
  it('45 sinfning hammasi bor va sarlavhasi yozilgan', () => {
    for (let n = 1; n <= 45; n++) {
      expect(data[String(n)]?.length, `sinf ${n}`).toBeGreaterThan(0);
      expect(CLASS_TITLES[n], `sarlavha ${n}`).toBeTruthy();
    }
  });
  it('qoida jadvali faqat 1–45 sinflarga ishora qiladi', () => {
    for (const [n, rule] of Object.entries(RELATED_CLASSES)) {
      for (const m of [Number(n), ...(rule.yordamchi ?? []), ...(rule.qoshimcha ?? [])]) expect(CLASS_TITLES[m]).toBeTruthy();
    }
  });
});

describe('searchItems', () => {
  it('kiyim sinfidan ko\'ylakni topadi (o\'zbekcha va ruscha)', () => {
    expect(searchItems(data['25'], ['ko\'ylak']).length).toBeGreaterThan(0);
    expect(searchItems(data['25'], ['обувь']).length).toBeGreaterThan(0);
  });
  it('kalit so\'z bo\'lmasa bo\'sh', () => expect(searchItems(data['25'], [])).toEqual([]));
});

describe('parseCandidates', () => {
  it('uydirma sinf raqamlarini tashlaydi', () => {
    expect(parseCandidates('{"classes":[25,46,0,"35",25],"keywords":["kiyim"]}')).toEqual({ classes: [25, 35], keywords: ['kiyim'] });
  });
});

describe('relatedCandidates', () => {
  it('bog\'liq sinflarni qo\'shadi, borini takrorlamaydi', () => {
    expect(relatedCandidates([25, 35])).toEqual([18, 24, 39, 42]);
  });
});

describe('validateRecommendation', () => {
  const offered: Record<number, TxxtItem[]> = { 25: [[250001, 'kiyim', 'одежда']], 35: [[350001, 'reklama', 'реклама']] };
  it('ko\'rsatilmagan sinf, uydirma tovar va noma\'lum rolni tashlaydi', () => {
    const reply = JSON.stringify({
      classes: [
        { number: 35, role: 'yordamchi', reason: 'sotuv', condition: 'Alohida chakana savdo xizmati bo‘lsa', items: [350001, 999] },
        { number: 25, role: 'asosiy', reason: 'kiyim', items: [250001] },
        { number: 9, role: 'asosiy', reason: 'x', items: [] },
        { number: 25, role: 'qoshimcha', reason: 'takror', items: [] },
      ],
    });
    const result = validateRecommendation(reply, offered);
    expect(result.map((c) => [c.number, c.role])).toEqual([[25, 'asosiy'], [35, 'yordamchi']]);
    expect(result[1].items).toEqual([{ position: 350001, name: 'reklama' }]);
  });
  it('does not promote an optional class', () => {
    const result = validateRecommendation('{"classes":[{"number":35,"role":"qoshimcha","reason":"savdo","condition":"alohida xizmat bo‘lsa","items":[350001]}]}', offered);
    expect(result).toEqual([]);
  });
  it('requires an explicit condition and rejects a related-only primary', () => {
    const result = validateRecommendation(JSON.stringify({ classes: [
      { number: 35, role: 'asosiy', reason: 'savdo', items: [350001] },
      { number: 35, role: 'qoshimcha', reason: 'savdo', items: [350001] },
      { number: 25, role: 'asosiy', reason: 'kiyim', items: [250001] },
    ] }), offered, 'ru', [25]);
    expect(result.map(({ number, items }) => [number, items[0].name])).toEqual([[25, 'одежда']]);
  });
  it('retains multiple explicitly stated principal classes', () => {
    const result = validateRecommendation(JSON.stringify({ classes: [
      { number: 25, role: 'asosiy', reason: 'kiyim', items: [250001] },
      { number: 35, role: 'asosiy', reason: 'alohida reklama xizmati', items: [350001] },
    ] }), offered, 'uz', [25, 35]);
    expect(result.map(({ number }) => number)).toEqual([25, 35]);
  });
});
