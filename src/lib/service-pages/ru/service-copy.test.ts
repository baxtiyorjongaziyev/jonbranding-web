import { describe, expect, it } from 'vitest';
import { PACKAGING_PAGE } from '../packaging';
import { BRANDBOOK_PAGE } from '../brandbook';
import { PATENT_PAGE } from '../patent';
import { PACKAGING_PAGE_RU } from './packaging';
import { BRANDBOOK_PAGE_RU } from './brandbook';
import { PATENT_PAGE_RU } from './patent';
import { LOGO_PAGE } from '../logo';
import { NAMING_PAGE } from '../naming';
import { VISUAL_IDENTITY_PAGE } from '../visual-identity';
import { LOGO_PAGE_RU } from './logo';
import { NAMING_PAGE_RU } from './naming';
import { VISUAL_IDENTITY_PAGE_RU } from './visual-identity';

describe.each([
  [NAMING_PAGE, NAMING_PAGE_RU],
  [LOGO_PAGE, LOGO_PAGE_RU],
  [VISUAL_IDENTITY_PAGE, VISUAL_IDENTITY_PAGE_RU],
  [PACKAGING_PAGE, PACKAGING_PAGE_RU],
  [BRANDBOOK_PAGE, BRANDBOOK_PAGE_RU],
  [PATENT_PAGE, PATENT_PAGE_RU],
])('Russian service content parity', (uz, ru) => {
  it('keeps price, stable route identifiers, proof and sections aligned', () => {
    expect(ru.source).toBe(uz.source);
    expect(ru.serviceKey).toBe(uz.serviceKey);
    expect(ru.price).toBe(uz.price);
    expect(ru.priceValue).toBe(uz.priceValue);
    expect(ru.duration?.match(/\d+/g)).toEqual(uz.duration?.match(/\d+/g));
    expect(ru.related?.map((item) => item.href)).toEqual(uz.related?.map((item) => item.href));
    expect(ru.related?.map((item) => item.price.replace(/\D/g, ''))).toEqual(uz.related?.map((item) => item.price.replace(/\D/g, '')));
    expect(ru.deliverables.items.map((item) => item.details.length)).toEqual(uz.deliverables.items.map((item) => item.details.length));
    expect(ru.process.steps).toHaveLength(uz.process.steps.length);
    expect(ru.proof?.quotes?.length ?? 0).toBe(uz.proof?.quotes?.length ?? 0);
  });

  it('provides Russian display copy', () => {
    const isRussian = (value: string) => /[А-Яа-яЁё]/.test(value);
    expect(isRussian(ru.hero.title)).toBe(true);
    expect(ru.faqs.every((item) => isRussian(item.q) && isRussian(item.a))).toBe(true);
    expect(ru.proof?.quotes?.every((item) => isRussian(item.quote)) ?? true).toBe(true);
  });
});
