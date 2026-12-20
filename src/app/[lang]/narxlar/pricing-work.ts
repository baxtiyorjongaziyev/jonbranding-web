import type { ServiceId } from '@/lib/sales-content';

export const pricingWork: Record<'standard' | 'identity' | 'premium' | 'vip', string[]> = {
  standard: ['unvan', 'belif'],
  identity: ['arfadel', 'prime-fit-brend-identikasi'],
  premium: ['shirona', 'arfadel'],
  vip: ['rashmilk', 'esviro-spa', 'boyarin'],
};

export const serviceWork: Partial<Record<ServiceId, string[]>> = {
  'brand-strategy': ['shirona'],
  naming: ['belif', 'unvan', 'arfadel', 'shirona'],
  logo: ['prime-fit-brend-identikasi', 'arfadel', 'shirona'],
  'visual-identity': ['arfadel', 'prime-fit-brend-identikasi'],
  brandbook: ['shirona', 'arfadel'],
  packaging: ['boyarin', 'esviro-spa'],
  'packaging-extra': ['rashmilk', 'esviro-spa'],
  'trademark-search': ['unvan'],
};

const approved = new Set(Object.values(pricingWork).flat());
export function isPricingWork(project: { slug: string }) {
  return approved.has(project.slug);
}

export const instagramWork = [
  { slug: 'unvan', title: 'Unvan', post: 'p/DdJexlbDWiR' },
  { slug: 'belif', title: 'Belif', post: 'reel/Dfh-SBitW6K' },
].map(({ slug, title, post }) => ({
  slug,
  title,
  client: title,
  category: 'naming',
  categoryLabel: '',
  coverImage: '/images/pricing/' + slug + '.jpg',
  href: 'https://www.instagram.com/baxtiyorjongaziyev/' + post + '/',
}));
