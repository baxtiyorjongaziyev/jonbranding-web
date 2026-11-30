import uz from './package-labels/uz.json';
import ru from './package-labels/ru.json';
import en from './package-labels/en.json';
import zh from './package-labels/zh.json';
import type { Package } from './types';

type PackageLabels = Record<Package['id'], Pick<Package, 'name' | 'audience' | 'features' | 'duration'> & { badge?: string }>;
const translations = new Map<string, PackageLabels>(Object.entries({ uz, ru, en, zh }));

/** Prices and IDs are shared; localized presentation never controls composition. */
export function getPackages(lang: string): Package[] {
  const labels = translations.get(lang) ?? uz;
  return [
    { id: 'vip', services: { naming: 1, logo: 1, 'visual-identity': 1, brandbook: 1, 'trademark-standard': 1, packaging: 1, 'packaging-extra': 2 }, price: '70 000 000', separate: '85 000 000', saving: '15 000 000', ...labels.vip },
    { id: 'premium', services: { naming: 1, logo: 1, 'visual-identity': 1, brandbook: 1, 'trademark-standard': 1 }, price: '55 000 000', separate: '65 000 000', saving: '10 000 000', featured: true, ...labels.premium },
    { id: 'standard', services: { naming: 1, logo: 1, 'trademark-standard': 1 }, price: '20 000 000', separate: '23 000 000', saving: '3 000 000', ...labels.standard },
  ];
}
