import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDate } from './format-date';

describe('formatDate', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ['uz', '20-dekabr, 2026', '05/01/2026'],
    ['ru', '20 декабря 2026 г.', '05.01.2026'],
    ['en', 'December 20, 2026', '1/5/2026'],
    ['zh', '2026年12月20日', '2026/1/5'],
  ] as const)('formats %s without runtime locale data', (lang, long, short) => {
    // Workers'dagi workerd'da o'zbekcha ma'lumot yo'q: natija "2026 M12 20" bo'lib chiqadi.
    const broken = () => { throw new Error('Intl is not available'); };
    vi.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(broken);
    vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(broken);

    expect(formatDate('2026-12-20', lang)).toBe(long);
    expect(formatDate('2026-01-05T04:00:50.294Z', lang, 'short')).toBe(short);
  });

  it('has all twelve months in every language', () => {
    for (const lang of ['uz', 'ru', 'en', 'zh'] as const) {
      const dates = Array.from({ length: 12 }, (_, month) => formatDate(new Date(Date.UTC(2026, month, 1)), lang));
      expect(new Set(dates).size).toBe(12);
      expect(dates.join(' ')).not.toContain('undefined');
    }
  });

  it('returns an empty string for an invalid date', () => {
    expect(formatDate('not a date', 'uz')).toBe('');
  });
});
