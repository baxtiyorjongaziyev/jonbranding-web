import { getPublishedSection } from '@/lib/data/website-text';
import type { Locale } from '@/lib/i18n/locale';
import type { Package, ServiceId } from '@/lib/sales-content';
import uzSectors from '@/locales/solutions/sectors/uz.json';
import uzPackages from '@/locales/solutions/packages/uz.json';
import ruSectors from '@/locales/solutions/sectors/ru.json';
import ruPackages from '@/locales/solutions/packages/ru.json';
import enSectors from '@/locales/solutions/sectors/en.json';
import enPackages from '@/locales/solutions/packages/en.json';
import zhSectors from '@/locales/solutions/sectors/zh.json';
import zhPackages from '@/locales/solutions/packages/zh.json';
import ui from '@/locales/solutions/ui.json';

const uz = { ...uzSectors, ...uzPackages };
const texts: Record<Locale, typeof uz> = {
  uz,
  ru: { ...ruSectors, ...ruPackages },
  en: { ...enSectors, ...enPackages },
  zh: { ...zhSectors, ...zhPackages },
};

export type SolutionSlug = keyof typeof uz;
type Project = { name: string; slug: string; image: string };
type Solution = {
  projects: [Project, Project];
  services: ServiceId[];
  packageId?: Package['id'];
};

// Assets from published portfolio entries. Keep marketing pages independent of CMS availability.
function project(name: string, slug: string, asset: string): Project {
  return { name, slug, image: `https://cdn.sanity.io/images/h6ymmj0v/production/${asset}` };
}

export const solutions: Record<SolutionSlug, Solution> = {
  'kafe-va-restoran-brendingi': {
    projects: [
      project('Belif', 'belif-cafe-bakery', 'b0d4ae82bdde21be02ff20f118d37de9175ce672-1600x900.jpg'),
      project('Shirona Café & Bakery', 'shirona', 'c20511074994aad8327b59b31215008e6d0f14a8-1024x1536.jpg'),
    ],
    services: ['visual-identity', 'logo', 'brandbook'],
  },
  'oziq-ovqat-qadoqlari': {
    projects: [
      project('Rash Milk', 'rashmilk', '5ccde5ef2fe891cb0d1126a5f107be1178e36ea0-1995x2560.jpg'),
      project('Sarmilk', 'sarmilk', '07a70f5ac437bccca69653fffb6a1d632d4b6c05-3943x2218.png'),
    ],
    services: ['packaging', 'packaging-extra'],
  },
  'logotip-va-brendbuk': {
    projects: [
      project('Arfadel', 'arfadel', '8ff41e2d72025c6d449fd3fd1a52e3c1a55723e7-7995x4500.png'),
      project('Prime Fit', 'prime-fit-brend-identikasi', '94b19aaeac7b9213f58c2adf997d65f576e227c0-1536x1024.jpg'),
    ],
    services: ['logo', 'brandbook'],
    packageId: 'identity',
  },
  'neyming-va-logotip': {
    projects: [
      project('Zayyan', 'bekmarket-zayyan-naming-branding', '54b562f0d229635efc81045e999998ea16eafc5f-1376x768.jpg'),
      project('Shirona Café & Bakery', 'shirona', '309f735bd301337682f2964cae0f307b8bf57561-1023x1537.jpg'),
    ],
    services: ['naming', 'logo'],
    packageId: 'standard',
  },
};

export const solutionSlugs = Object.keys(solutions) as SolutionSlug[];
export const solutionPath = (slug: SolutionSlug) => `/xizmatlar/${slug}`;

const pages = (lang: Locale) => getPublishedSection(lang, 'solutionPages', texts[lang]);
export const solutionLabels = (lang: Locale) => getPublishedSection(lang, 'solutionLabels', ui[lang]);

export async function solutionLinks(lang: Locale) {
  const copy = await pages(lang);
  return solutionSlugs.map(slug => ({ href: solutionPath(slug), label: copy[slug].link }));
}

export async function solutionDirectory(lang: Locale) {
  const [links, labels] = await Promise.all([solutionLinks(lang), solutionLabels(lang)]);
  return { title: labels.solutions, links: [...links, { href: '/narxlar#packages', label: labels.compare }] };
}

export async function solutionContent(lang: Locale, slug: SolutionSlug) {
  const [copy, labels] = await Promise.all([pages(lang), solutionLabels(lang)]);
  return { ...solutions[slug], copy: copy[slug], ui: labels };
}
