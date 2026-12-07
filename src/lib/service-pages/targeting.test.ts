import { describe, expect, it } from 'vitest';
import uz from '@/locales/targeting-uz.json';
import ru from '@/locales/targeting-ru.json';
import en from '@/locales/targeting-en.json';
import zh from '@/locales/targeting-zh.json';
import { TARGETING_TIER_IDS, fillTargetingTokens, getTargetingTiers } from './targeting';

const copies = { uz, ru, en, zh };
const shape = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(shape)
    : value && typeof value === 'object'
      ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
      : typeof value;

describe('targeting page', () => {
  it.each(['uz', 'ru', 'en', 'zh'] as const)('has three tiers with the same prices in every language (%s)', (lang) => {
    const { tiers } = getTargetingTiers(lang);
    expect(tiers.map((tier) => tier.id)).toEqual([...TARGETING_TIER_IDS]);
    expect(tiers.map((tier) => tier.price)).toEqual(['3 600 000', '6 000 000', '8 400 000']);
  });

  it.each(['ru', 'en', 'zh'] as const)('%s copy has the same structure as Uzbek', (lang) => {
    expect(shape(copies[lang])).toEqual(shape(uz));
  });

  it.each(['uz', 'ru', 'en', 'zh'] as const)('keeps prices out of the copy and fills every token (%s)', (lang) => {
    const raw = JSON.stringify(copies[lang]);
    expect(raw).not.toMatch(/\d \d{3} \d{3}/);
    const filled = JSON.stringify(fillTargetingTokens(copies[lang], lang));
    expect(filled).not.toMatch(/\{[A-Za-z]+\}/);
    expect(filled).toContain('3 600 000');
  });

  it.each(['uz', 'ru', 'en', 'zh'] as const)('puts each tier price on its own token (%s)', (lang) => {
    expect(fillTargetingTokens('{standardPrice}|{premiumPrice}|{vipPrice}', lang)).toBe('3 600 000|6 000 000|8 400 000');
  });

  it.each(['uz', 'ru', 'en', 'zh'] as const)('names every tier (%s)', (lang) => {
    expect(Object.keys(copies[lang].pricing.tierNames)).toEqual([...TARGETING_TIER_IDS]);
  });
});
