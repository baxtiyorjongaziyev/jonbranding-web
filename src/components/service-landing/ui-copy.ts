import type { Locale } from '@/lib/i18n/locale';
import type uz from '@/locales/uz.json';

export type ServiceLang = Locale;
export type ServiceLandingCopy = typeof uz.serviceLanding;
export type ServiceLeadFormCopy = ServiceLandingCopy['lead'];

export function formatServicePrice(price: string, priceFrom: boolean | undefined, copy: ServiceLandingCopy): string {
  const amount = [price.trim(), copy.currency].join(' ');
  return priceFrom ? copy.priceFromPattern.replace('{amount}', amount) : amount;
}
