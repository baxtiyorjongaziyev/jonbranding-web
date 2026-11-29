import type { Package, Service, ServiceId } from './types';

export const priceNumber = (price: string): number => Number(price.replace(/[^\d]/g, '')) || 0;

export function productBookQuote(
  services: Service[], packages: Package[], quantities: Partial<Record<ServiceId, number>>,
  extraClasses: number, selectedPackageId: Package['id'] | null,
) {
  const qty = new Map(Object.entries(quantities));
  const count = (id: ServiceId) => Math.max(0, Math.floor(qty.get(id) ?? 0));
  const classes = Number.isFinite(extraClasses) ? Math.max(0, Math.floor(extraClasses)) : 0;
  const search = services.find(s => s.id === 'trademark-search');
  const classFee = count('trademark-search') * classes * priceNumber(search?.addon?.price ?? '0');
  const subtotal = services.reduce((sum, s) => sum + count(s.id) * priceNumber(s.price), classFee);
  const selected = packages.find(p => p.id === selectedPackageId && Object.entries(p.services).every(([id, n]) => count(id as ServiceId) >= n));
  const covering = packages.filter(p => {
    const included = new Map(Object.entries(p.services));
    return services.some(s => count(s.id) > 0) && services.every(s => count(s.id) <= (included.get(s.id) ?? 0));
  }).sort((a, b) => priceNumber(a.price) - priceNumber(b.price))[0];
  const packageOption = selected ?? covering;
  const included = new Map(Object.entries(packageOption?.services ?? {}));
  const remainder = (s: Service) => Math.max(0, count(s.id) - (included.get(s.id) ?? 0));
  const extras = services.reduce((sum, s) => sum + remainder(s) * priceNumber(s.price), classFee);
  const packageTotal = packageOption ? priceNumber(packageOption.price) + extras : Infinity;
  const appliedPackage = packageOption && packageTotal < subtotal ? packageOption : undefined;
  const estimate = services.some(s => s.priceKind === 'starting' && (appliedPackage ? remainder(s) : count(s.id)) > 0);
  return { subtotal, base: appliedPackage ? packageTotal : subtotal, appliedPackage, extras, estimate };
}
