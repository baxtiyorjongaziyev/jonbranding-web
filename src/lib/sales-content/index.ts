/**
 * Sotuv kontenti — til bo'yicha tanlash.
 *
 * `/narxlar` va `/credentials` shu yerdan o'qiydi.
 * Narxlar barcha tillarda bir xil (so'mda) — faqat matn tarjima qilinadi.
 */

import { uz as uzBase } from './uz';
import { catalogRelease, publishSales } from './published';
import { ru } from './ru';
import { en } from './en';
import { zh } from './zh';
import { getArbounFee } from './arboun';
import type { SalesContent, LocalizedSalesContent, ServiceId } from './types';

export type {
  Faq,
  Job,
  Package,
  ProcessStep,
  LocalizedSalesContent as SalesContent,
  SalesUi,
  Service,
  ServiceId,
  ServiceGroup,
  WhyUsItem,
} from './types';

const uz = publishSales(uzBase, 'uz', catalogRelease);
const BY_LOCALE: Record<string, SalesContent> = {
  uz,
  ru: publishSales(ru, 'ru', catalogRelease),
  en: publishSales(en, 'en', catalogRelease),
  zh: publishSales(zh, 'zh', catalogRelease),
};

/** Til bo'yicha kontent. Noma'lum til kelsa — o'zbekcha (asosiy til). */
export function getSalesContent(lang?: string): LocalizedSalesContent {
  const locale = lang ?? 'uz';
  const content = BY_LOCALE[locale] ?? uz;
  return {
    ...content,
    serviceGroups: content.serviceGroups.map(group => ({
      ...group,
      items: group.items.map(service => ({ ...service, priceKind: service.id === 'packaging-extra' ? 'starting' : 'fixed' })),
    })),
    arbounFee: getArbounFee(locale),
  };
}

/**
 * Eski nomlar — o'zbekcha kontentga ishora qiladi.
 * Tilga bog'liq joylarda `getSalesContent(lang)` ishlatilsin.
 */
const services = uz.serviceGroups.flatMap(group => group.items);
export const EXPERT_CHECK_SERVICE = services.find(item => item.id === 'trademark-search')!;
export const BRAND_STRATEGY_SERVICE = services.find(item => item.id === 'brand-strategy')!;

export const SERVICE_GROUPS = uz.serviceGroups;
export const PACKAGES = uz.packages;
export const FAQS = uz.faqs;
export const WHY_US = uz.whyUs;
export const GUARANTEES = uz.guarantees;
export const JOBS = uz.jobs;
export const PROCESS_STEPS = uz.processSteps;
export const PRICE_FACTORS = uz.priceFactors;

/** Kategoriyalar xizmat ID si bo'yicha — tarjima qilinsa ham buzilmaydi. */
export const SERVICE_CATEGORIES: Partial<Record<ServiceId, string[]>> = {
  'brand-strategy': ['brand-strategy'],
  naming: ['naming', 'brand-strategy'],
  logo: ['logo-design'],
  'visual-identity': ['corporate-style'],
  brandbook: ['brandbook', 'brand-strategy'],
  packaging: ['packaging'],
  'packaging-extra': ['packaging'],
};

const CATEGORIES_BY_SERVICE = new Map<string, string[]>(Object.entries(SERVICE_CATEGORIES));

/** Xizmatga mos portfolio kategoriyalari; mosi bo'lmasa bo'sh ro'yxat (masalan patent). */
export function serviceCategories(serviceId: string): string[] {
  return CATEGORIES_BY_SERVICE.get(serviceId) ?? [];
}

export const ALL_SERVICES = uz.serviceGroups.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.title }))
);
