import { describe, expect, it } from 'vitest';
import { packageDurationRange, serviceDuration } from './durations';

describe('official durations for page copy', () => {
  it.each([['uz', '7 kun', '20–45 kun'], ['ru', '7 дней', '20–45 дней'], ['en', '7 days', '20–45 days'], ['zh', '7 天', '20–45 天']])(
    '%s takes the logo term and the package range from the price list',
    (lang, logo, packages) => {
      expect(serviceDuration(lang, 'logo')).toBe(logo);
      expect(packageDurationRange(lang)).toBe(packages);
    },
  );

  it('fails loudly when a service has no fixed term', () => {
    expect(() => serviceDuration('uz', 'brand-strategy')).toThrow('brand-strategy');
  });
});
