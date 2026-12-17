import type { Package, Service, ServiceId } from './types';

export const priceNumber = (price: string): number => Number(price.replace(/[^\d]/g, '')) || 0;

export function productBookQuote(
  services: Service[],
  packages: Package[],
  quantities: Partial<Record<ServiceId, number>>,
  extraClasses: number,
  selectedPackageId: Package['id'] | null
) {
  const qty = new Map(Object.entries(quantities));
  const count = (id: ServiceId) => Math.max(0, Math.floor(qty.get(id) ?? 0));
  const classes = Number.isFinite(extraClasses) ? Math.max(0, Math.floor(extraClasses)) : 0;
  const search = services.find((s) => s.id === 'trademark-search');
  const classFee = count('trademark-search') * classes * priceNumber(search?.addon?.price ?? '0');
  const subtotal = services.reduce((sum, s) => sum + count(s.id) * priceNumber(s.price), classFee);
  // Compare complete offers, including a smaller package plus all requested extras.
  // Do not substitute services or apply a second discount to an existing package.
  const options = packages.flatMap((pkg) => {
    const included = new Map(Object.entries(pkg.services));
    if (!Object.entries(pkg.services).every(([id, n]) => count(id as ServiceId) >= n)) return [];
    const remaining = (s: Service) => count(s.id) - (included.get(s.id) ?? 0);
    const extras = services.reduce((sum, s) => sum + remaining(s) * priceNumber(s.price), classFee);
    const estimate = services.some((s) => s.priceKind === 'starting' && remaining(s) > 0);
    return [{ appliedPackage: pkg, base: priceNumber(pkg.price) + extras, extras, estimate }];
  });
  const best = options.sort(
    (a, b) =>
      a.base - b.base ||
      Number(b.appliedPackage.id === selectedPackageId) - Number(a.appliedPackage.id === selectedPackageId)
  )[0];
  if (best && best.base < subtotal) return { subtotal, ...best };
  return {
    subtotal,
    base: subtotal,
    extras: subtotal,
    appliedPackage: undefined,
    estimate: services.some((s) => s.priceKind === 'starting' && count(s.id) > 0),
  };
}

/** A prepaid standalone service may receive 5%. Package savings never stack. */
export function payable(quote: ReturnType<typeof productBookQuote>, prepaid: boolean) {
  return prepaid && !quote.appliedPackage ? Math.round(quote.base * 0.95) : quote.base;
}
