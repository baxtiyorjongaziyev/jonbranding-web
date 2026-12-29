import { describe, expect, it } from 'vitest';
import { getServicePage, SERVICE_PAGE_KEYS } from '@/lib/service-pages/i18n';
import { publishLanding } from '@/lib/service-pages/published';
import { catalogFields } from './editorial';
import { catalogRows, formatAmount, packageTotal, renderRates, validatedPrices } from './catalog';
import { currentPrices, publishSales, shortAmount } from './published';
import { priceNumber, productBookQuote } from './quote';
import { getSalesContent } from './index';
import { uz } from './uz';
import { ru } from './ru';
import { en } from './en';
import { zh } from './zh';

const rows = catalogRows(uz);
const locales = { uz, ru, en, zh } as const;
const changed = { ...currentPrices, logo: currentPrices.logo + 1, 'extra-class': currentPrices['extra-class'] + 1 };
const languages = ['uz', 'ru', 'en', 'zh'] as const;

describe('published price list', () => {
  it('validates every ID independently from Studio row order', () => {
    expect(rows).toHaveLength(18);
    expect(validatedPrices([...rows].reverse(), uz)).toEqual(currentPrices);
    expect(() => validatedPrices(rows.slice(1), uz)).toThrow();
    expect(() => validatedPrices([rows[1], ...rows.slice(1)], uz)).toThrow();
    expect(() => validatedPrices([null as never, ...rows.slice(1)], uz)).toThrow();
  });

  it.each([0, -1, 0.75, Number.MAX_SAFE_INTEGER + 1, NaN, Infinity])('rejects an invalid input (%s)', amount => {
    expect(() => validatedPrices([{ ...rows[0], amount }, ...rows.slice(1)], uz)).toThrow();
  });

  it('rejects packages which no longer save anything, without touching payment rules', () => {
    for (const pkg of uz.packages) {
      const total = packageTotal(pkg, currentPrices);
      const rates = rows.map(row => row.id === 'package-' + pkg.id ? { ...row, amount: total } : row);
      expect(() => validatedPrices(rates, uz)).toThrow();
      expect(total).toBe(priceNumber(pkg.separate));
    }
  });

  it.each(languages)('synchronizes packages, extra classes and standalone quotes (%s)', lang => {
    const base = locales[lang];
    const published = publishSales(base, lang, { prices: changed });
    const services = published.serviceGroups.flatMap(group => group.items);
    const original = getSalesContent(lang);
    expect(original.packages).toEqual(base.packages);
    expect(productBookQuote(services, published.packages, { logo: 1 }, 0, null).base).toBe(changed.logo);
    expect(productBookQuote(services, published.packages, { 'trademark-search': 1 }, 3, null).base)
      .toBe(changed['trademark-search'] + 3 * changed['extra-class']);
    expect(published.faqs[0].q).toContain(shortAmount(changed.logo, lang));
    for (const pkg of published.packages) {
      const total = packageTotal(pkg, changed);
      expect(priceNumber(pkg.separate)).toBe(total);
      expect(priceNumber(pkg.saving)).toBe(total - priceNumber(pkg.price));
    }
    expect(JSON.stringify(original)).not.toMatch(/\{(?:rate:|strategyShort|logoShort)/);
  });

  it.each(languages)('uses a single price revision for landing pages and linked services (%s)', lang => {
    for (const key of SERVICE_PAGE_KEYS) {
      const source = getServicePage(lang, key);
      const page = publishLanding(source, key, lang, changed);
      expect(page.price).toBe(formatAmount(changed[key === 'patent' ? 'trademark-search' : key]));
      expect(page.priceValue).toBe(changed[key === 'patent' ? 'trademark-standard' : key]);
      const linked = page.related?.find(item => item.href.endsWith('/logo-dizayni'));
      if (linked) expect(linked.price).toContain(formatAmount(changed.logo));
      expect(JSON.stringify(page)).not.toMatch(/\{(?:rate:|logoShort|strategyShort)/);
    }
  });

  it('honors approved editorial fields together with the numeric catalog', () => {
    const base = getSalesContent('uz');
    const content = publishSales(uz, 'uz', { prices: changed, copy: {
      uz: { sales: [{ path: 'serviceGroups.0.items.0.lead', value: base.serviceGroups[0].intro }] },
    } });
    expect(content.serviceGroups[0].items[0].lead).toBe(base.serviceGroups[0].intro);
  });

  it('applies inline currency fields only to known keys and preserves display qualifiers', () => {
    expect(renderRates('{rate:logo} / +{rate:extra-class}', changed))
      .toBe(formatAmount(changed.logo) + ' / +' + formatAmount(changed['extra-class']));
    expect(() => renderRates('{rate:constructor}', changed)).toThrow();
    const updated = publishSales(en, 'en', { prices: { ...changed, 'packaging-extra': changed['packaging-extra'] + 1 } });
    const extra = updated.serviceGroups.flatMap(group => group.items).find(item => item.id === 'packaging-extra');
    expect(extra?.price).toBe('from ' + formatAmount(changed['packaging-extra'] + 1));
  });

  it('keeps CRM fields, client quotes, prices and technical values out of the copy editor', () => {
    const sales = catalogFields('sales', getSalesContent('uz'));
    const product = catalogFields('logo', getServicePage('uz', 'logo'));
    expect(sales.has('serviceGroups.0.items.0.lead')).toBe(true);
    expect(sales.has('serviceGroups.0.items.0.price')).toBe(false);
    expect(sales.has('serviceGroups.0.items.0.name')).toBe(false);
    expect(sales.has('faqs.0.q')).toBe(false);
    expect(product.has('hero.title')).toBe(true);
    expect([...product.keys()].some(key => /source|serviceKey|href|quotes|price/.test(key))).toBe(false);
  });
});
