export const pricingWork: Record<'standard' | 'identity' | 'premium' | 'vip', string[]> = {
  standard: ['beyaz'],
  identity: [],
  premium: ['shirona'],
  vip: ['esviro-spa', 'rashmilk'],
};

const approved = new Set(Object.values(pricingWork).flat());

export function isPricingWork(project: { slug: string }) {
  return approved.has(project.slug);
}
