import { describe, expect, it } from 'vitest';
import { getSalesContent } from './index';

const uz = getSalesContent('uz');
const ru = getSalesContent('ru');
const numbers = (value = '') => value.match(/\d+/g) ?? [];
const amount = (value = '') => value.replace(/\D/g, '');
const timing = (value = '') => {
  const unit = /ish|рабоч/i.test(value) ? 'workday'
    : /oy|месяц/i.test(value) ? 'month'
    : /kun|день|дня|дней/i.test(value) ? 'day' : '';
  return [numbers(value), unit];
};
const serviceFacts = (language: typeof uz) => language.serviceGroups.flatMap(group =>
  group.items.map(service => ({
    id: service.id, price: amount(service.price), kind: service.priceKind,
    duration: timing(service.duration), addon: amount(service.addon?.price),
  })),
);
const packageFacts = (language: typeof uz) => language.packages.map(item => ({
  id: item.id, price: amount(item.price), separate: amount(item.separate),
  saving: amount(item.saving), services: item.services, duration: timing(item.duration),
}));

describe('RU quotes match the canonical Uzbek offer', () => {
  it('keeps service price, terms and add-on prices unchanged across translations', () => {
    expect(serviceFacts(ru)).toEqual(serviceFacts(uz));
  });

  it('keeps package contents, amount, savings and timeline unchanged', () => {
    expect(packageFacts(ru)).toEqual(packageFacts(uz));
  });
});
