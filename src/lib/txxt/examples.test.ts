import { expect, it } from 'vitest';
import items from '@/data/txxt-items.json';
import { localRecommendation } from './local';
import type { TxxtItems, TxxtLang } from './recommend';

// Sahifadagi namuna tugmalari model ishlamaganda ham to'g'ri asosiy sinfni berishi shart.
const EXPECTED = [43, 25, 35, 41, 44];

it.each<TxxtLang>(['uz', 'ru', 'en', 'zh'])('namuna tugmalari zaxirada ham to\'g\'ri sinf beradi: %s', async (lang) => {
  const dictionary = (await import(`@/locales/${lang}.json`)).default;
  const examples: string[] = dictionary.patentCalculatorPage.trademarkCalculator.advisorExamples.split('|');
  const main = examples.map((example) =>
    localRecommendation(example, items as unknown as TxxtItems, lang).filter((c) => c.role === 'asosiy').map((c) => c.number));
  expect(main.map((numbers, i) => [examples[i], numbers.includes(EXPECTED[i]), numbers])).toEqual(
    main.map((numbers, i) => [examples[i], true, numbers]));
});

it('en/zh zaxirasi taxmin qilmaydi: noma\'lum faoliyatga bo\'sh javob', () => {
  expect(localRecommendation('Piano tuning', items as unknown as TxxtItems, 'en')).toEqual([]);
  expect(localRecommendation('钢琴调音', items as unknown as TxxtItems, 'zh')).toEqual([]);
});
