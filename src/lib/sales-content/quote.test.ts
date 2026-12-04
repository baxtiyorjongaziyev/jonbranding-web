import { describe, expect, it } from 'vitest';
import { getSalesContent } from './index';
import { productBookQuote } from './quote';

const content = getSalesContent('en');
const services = content.serviceGroups.flatMap(group => group.items);
describe('product-book quote', () => {
  it('retains Standard savings when adding a trademark search', () => {
    const quote = productBookQuote(services, content.packages, { naming: 1, logo: 1, 'trademark-standard': 1, 'trademark-search': 1 }, 0, 'standard');
    expect(quote.base).toBe(20_880_000);
    expect(quote.appliedPackage?.id).toBe('standard');
    expect(quote.extras).toBe(880_000);
  });
  it('prices VIP plus an extra packaging variant as an estimate', () => {
    const vip = content.packages.find(p => p.id === 'vip');
    if (!vip) throw new Error('VIP missing');
    const quote = productBookQuote(services, content.packages, { ...vip.services, 'packaging-extra': 3 }, 0, 'vip');
    expect(quote.base).toBe(74_000_000);
    expect(quote.estimate).toBe(true);
    expect(productBookQuote(services, content.packages, vip.services, 0, 'vip').estimate).toBe(false);
  });
  it('charges whole extra classes for every trademark search', () => {
    expect(productBookQuote(services, content.packages, { 'trademark-search': 2 }, 2.9, null).base).toBe(3_520_000);
  });
  it('drops package pricing when its contents are removed', () => {
    const quote = productBookQuote(services, content.packages, { logo: 1 }, 0, 'standard');
    expect(quote.base).toBe(8_000_000);
    expect(quote.appliedPackage).toBeUndefined();
  });
});
