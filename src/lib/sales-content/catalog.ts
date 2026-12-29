import type { Package, SalesContent, ServiceId } from './types';
import { priceNumber } from './quote';

// Reserve room for percentage and multi-class calculations in integer UZS.
export const maxAmount = Math.floor(Number.MAX_SAFE_INTEGER / 100);

export type RateId = ServiceId | 'extra-class' | `package-${Package['id']}`;
export type Rate = { id: RateId; amount: number };
export type PriceList = Record<RateId, number>;

export function catalogRows(base: SalesContent) {
  const services = base.serviceGroups.flatMap(group => group.items);
  return [
    ...services.flatMap(service => {
      const main = { id: service.id, title: service.name, amount: priceNumber(service.price) };
      return service.addon ? [main, {
        id: 'extra-class' as const, title: service.addon.label, amount: priceNumber(service.addon.price),
      }] : [main];
    }),
    ...base.packages.map(item => ({
      id: `package-${item.id}` as const, title: item.name, amount: priceNumber(item.price),
    })),
  ];
}

export function packageTotal(item: Package, prices: PriceList) {
  return Object.entries(item.services).reduce(
    (total, [id, count]) => total + prices[id as ServiceId] * count, 0,
  );
}

// Studio and the release build check the same complete list. Partial, repeated
// or unknown IDs must never silently fall back to older prices.
export function validatedPrices(rows: Rate[], base: SalesContent): PriceList {
  const expected = catalogRows(base);
  if (!Array.isArray(rows) || rows.length !== expected.length) {
    throw new Error('Barcha xizmat va paketlar narxini kiriting.');
  }
  const values = new Map(rows.map(row => [row?.id, row?.amount]));
  for (const { id, title } of expected) {
    const amount = values.get(id);
    if (!amount || !Number.isSafeInteger(amount) || amount < 1 || amount > maxAmount) {
      throw new Error(title + ' uchun musbat butun so‘m kiriting.');
    }
  }
  const prices = Object.fromEntries(values) as PriceList;
  for (const item of base.packages) {
    const separate = packageTotal(item, prices);
    if (!Number.isSafeInteger(separate) || prices[`package-${item.id}`] >= separate) {
      throw new Error(item.name + ' narxi xizmatlar yig‘indisidan kam bo‘lishi kerak.');
    }
  }
  return prices;
}

export const formatAmount = (amount: number) => amount.toLocaleString('en-US').replaceAll(',', ' ');

export function changeAmount(source: string, amount: number) {
  const original = formatAmount(priceNumber(source));
  return source.replace(original, formatAmount(amount));
}

export function pricedPackages(items: Package[], prices: PriceList): Package[] {
  return items.map(item => {
    const amount = prices[`package-${item.id}`];
    const total = packageTotal(item, prices);
    return {
      ...item, price: formatAmount(amount), separate: formatAmount(total), saving: formatAmount(total - amount),
    };
  });
}

export function renderRates(template: string, prices: PriceList) {
  return template.replace(/\{rate:([a-z-]+)\}/g, (_, id: RateId) => {
    if (!Object.hasOwn(prices, id)) throw new Error('Unknown service field');
    return formatAmount(prices[id]);
  });
}
