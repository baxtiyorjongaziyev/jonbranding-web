// Only redirects verified against published Sanity cases. A similar title or prefix is ambiguous.
const legacySlugs = new Map([
  ['den-aroma', 'den-aroma-brend-transformatsiyasi'],
  ['fidda', 'fidda-by-sevara-kumush-brendi'],
]);

export function portfolioAlias(slug: string): string | undefined {
  return legacySlugs.get(slug);
}

export function publishedPortfolioSlug(slug: string, published: ReadonlySet<string>): string | null {
  if (published.has(slug)) return slug;
  const alias = portfolioAlias(slug);
  return alias && published.has(alias) ? alias : null;
}
