import { describe, expect, it } from 'vitest';
import { getSalesContent } from './index';
import { productBookQuote, payable } from './quote';

const content = getSalesContent('en');
const services = content.serviceGroups.flatMap((group) => group.items);
describe('product-book quote', () => {
  it('retains Standard savings when adding a trademark search', () => {
    const quote = productBookQuote(
      services,
      content.packages,
      { naming: 1, logo: 1, 'trademark-express': 1, 'trademark-search': 1 },
      0,
      'standard'
    );
    expect(quote.base).toBe(22_880_000);
    expect(quote.appliedPackage?.id).toBe('standard');
    expect(quote.extras).toBe(880_000);
  });
  it('prices VIP plus an extra packaging variant as an estimate', () => {
    const vip = content.packages.find((p) => p.id === 'vip');
    if (!vip) throw new Error('VIP missing');
    const quote = productBookQuote(
      services,
      content.packages,
      { ...vip.services, 'packaging-extra': 3 },
      0,
      'vip'
    );
    expect(quote.base).toBe(76_000_000);
    expect(quote.estimate).toBe(true);
    expect(productBookQuote(services, content.packages, vip.services, 0, 'vip').estimate).toBe(false);
  });
  it('charges whole extra classes for every trademark search', () => {
    expect(productBookQuote(services, content.packages, { 'trademark-search': 2 }, 2.9, null).base).toBe(
      3_520_000
    );
  });
  it('prices Start with style and switches to Premium once the guide is added', () => {
    const cart = { naming: 1, logo: 1, 'trademark-express': 1, 'visual-identity': 1 };
    expect(productBookQuote(services, content.packages, cart, 0, null).base).toBe(40_000_000);
    expect(productBookQuote(services, content.packages, { ...cart, brandbook: 1 }, 0, 'standard').base).toBe(
      55_000_000
    );
    expect(
      productBookQuote(services, content.packages, { naming: 1, logo: 1, 'trademark-standard': 1 }, 0, null).base
    ).toBe(23_000_000);
  });
  it('drops package pricing when its contents are removed', () => {
    const quote = productBookQuote(services, content.packages, { logo: 1 }, 0, 'standard');
    expect(quote.base).toBe(8_000_000);
    expect(quote.appliedPackage).toBeUndefined();
  });
});

it.each(['uz', 'ru', 'en', 'zh'])(
  'validates package arithmetic, no double discounts and no phantom packaging in %s',
  (lang) => {
    const c = getSalesContent(lang);
    const list = c.serviceGroups.flatMap((g) => g.items);
    for (const pkg of c.packages) {
      const q = productBookQuote(list, c.packages, pkg.services, 0, pkg.id);
      const num = (s: string) => Number(s.replace(/\D/g, ''));
      expect(q.subtotal).toBe(num(pkg.separate));
      expect(q.subtotal - q.base).toBe(num(pkg.saving));
      expect(payable(q, true)).toBe(num(pkg.price));
      expect(!!pkg.services.packaging).toBe(pkg.id === 'vip');
    }
    expect(payable(productBookQuote(list, c.packages, { logo: 1 }, 0, null), true)).toBe(7_600_000);
  }
);
