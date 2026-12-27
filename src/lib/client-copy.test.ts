import { expect, it } from 'vitest';
import uz from '@/locales/uz.json';
import ru from '@/locales/ru.json';
import en from '@/locales/en.json';
import zh from '@/locales/zh.json';
import { getSalesFlow } from './sales-flow';
import { offersFor } from './oisha-offers';

const dictionaries = { uz, ru, en, zh };

it.each(['uz', 'ru', 'en', 'zh'] as const)('matches the full %s dictionary in sales and chat', lang => {
  const { salesFlow, websiteDevelopment, carWrapPage } = dictionaries[lang];
  expect(getSalesFlow(lang)).toEqual(salesFlow);
  const offers = offersFor(lang);
  expect(offers.find(item => item.id === 'website-landing')?.details).toBe(websiteDevelopment.landingText);
  expect(offers.find(item => item.id === 'car-0')?.details).toBe(carWrapPage.pricing.tiers[0].features.join('\n'));
});

it('uses the default sales copy for unsupported locales', () => {
  expect(getSalesFlow('unknown')).toEqual(uz.salesFlow);
});
