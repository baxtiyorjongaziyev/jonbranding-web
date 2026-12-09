import { getSalesContent, type Service, type ServiceId } from '@/lib/sales-content';

/** Tariflar tartibi: Standart, Premium, VIP (docs/NARXLAR.md, "Targeting reklama"). */
export const TARGETING_TIER_IDS = ['targeting-standard', 'targeting-premium', 'targeting-vip'] as const satisfies readonly ServiceId[];

export type TargetingTier = Pick<Service, 'id' | 'price' | 'deliverables' | 'audience'>;

/** Narx va tarkib faqat `sales-content` dan: sahifa matnida narx qo'lda yozilmaydi. */
export function getTargetingTiers(lang: string): { tiers: TargetingTier[]; currency: string } {
  const content = getSalesContent(lang);
  const services = content.serviceGroups.flatMap((group) => group.items);
  const tiers = TARGETING_TIER_IDS.map((id) => {
    const service = services.find((item) => item.id === id);
    if (!service) throw new Error(`Service "${id}" not found in sales content`);
    return { id: service.id, price: service.price, deliverables: service.deliverables, audience: service.audience };
  });
  return { tiers, currency: content.ui.currency };
}

/** `{standardPrice}`, `{premiumPrice}`, `{vipPrice}` va `{currency}` o'rniga haqiqiy qiymat qo'yadi. */
export function fillTargetingTokens<T>(value: T, lang: string): T {
  const { tiers, currency } = getTargetingTiers(lang);
  const [standard, premium, vip] = tiers;
  const values = new Map<string, string>([
    ['standardPrice', standard.price],
    ['premiumPrice', premium.price],
    ['vipPrice', vip.price],
    ['currency', currency],
  ]);
  const fill = (input: unknown): unknown => {
    if (typeof input === 'string') return input.replace(/\{([A-Za-z]+)\}/g, (match, key: string) => values.get(key) ?? match);
    if (Array.isArray(input)) return input.map(fill);
    if (input && typeof input === 'object') return Object.fromEntries(Object.entries(input).map(([k, v]) => [k, fill(v)]));
    return input;
  };
  return fill(value) as T;
}
