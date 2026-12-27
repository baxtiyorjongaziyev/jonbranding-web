import type { Locale } from '@/lib/i18n/locale';
import { getSalesContent, type Service } from '@/lib/sales-content';
import { priceNumber } from '@/lib/sales-content/quote';

// The catalog puts the "from" qualifier inside the price in different positions.
export function servicePrice(lang: Locale, service: Service): string {
  const amount = priceNumber(service.price).toLocaleString('en-US').replaceAll(',', ' ');
  const value = `${amount} ${getSalesContent(lang).ui.currency}`;
  if (service.priceKind !== 'starting' && service.id !== 'packaging-extra') return value;
  return { uz: `${value}dan`, ru: `от ${value}`, en: `from ${value}`, zh: `${value}起` }[lang];
}
