import published from '@/data/website-catalog.json';
import { applyText } from '../website-copy';
import { uz } from './uz';
import { catalogRows, changeAmount, formatAmount, pricedPackages, validatedPrices, type PriceList } from './catalog';
import type { CatalogRelease } from './editorial';
import type { SalesContent } from './types';

// The same verified revision is bundled into every server and client entry.
export const catalogRelease: CatalogRelease = published;
export const currentPrices = catalogRelease.prices ?? validatedPrices(catalogRows(uz), uz);

export function shortAmount(amount: number, lang: string) {
  const value = amount / (lang === 'zh' ? 10000 : 1000000);
  return lang === 'ru' ? String(value).replace('.', ',') : String(value);
}

export function strategyCopy(copy: string, lang: string, prices: PriceList = currentPrices) {
  const amount = prices['brand-strategy'];
  return copy.replaceAll('{strategyPrice}', formatAmount(amount))
    .replaceAll('{strategyShort}', shortAmount(amount, lang));
}

export function logoQuestion(copy: string, lang: string, prices: PriceList = currentPrices) {
  return copy.replaceAll('{logoShort}', shortAmount(prices.logo, lang));
}

export function publishSales(base: SalesContent, lang: string, release: CatalogRelease): SalesContent {
  const source = applyText(base, release.copy?.[lang]?.sales);
  const prices = release.prices ?? currentPrices;
  return {
    ...source,
    serviceGroups: source.serviceGroups.map(group => ({
      ...group, items: group.items.map(service => ({
        ...service,
        price: changeAmount(service.price, prices[service.id]),
        ...(service.id === 'brand-strategy' && { benefit: strategyCopy(service.benefit, lang, prices) }),
        ...(service.addon && { addon: {
          ...service.addon, price: changeAmount(service.addon.price, prices['extra-class']),
        } }),
      })),
    })),
    packages: pricedPackages(source.packages, prices),
    faqs: source.faqs.map((faq, index) => index === 0
      ? { ...faq, q: logoQuestion(faq.q, lang, prices) } : faq),
  };
}
