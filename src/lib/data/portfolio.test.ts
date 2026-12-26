import { describe, expect, it } from 'vitest';
import { publishedPortfolioSlug } from '../portfolio-aliases';

describe('publishedPortfolioSlug', () => {
  it.each([
    ['den-aroma', 'den-aroma-brend-transformatsiyasi'],
    ['fidda', 'fidda-by-sevara-kumush-brendi'],
  ])('resolves %s only to a published case', (slug, target) => {
    expect(publishedPortfolioSlug(slug, new Set([slug, target]))).toBe(slug);
    expect(publishedPortfolioSlug(slug, new Set([target]))).toBe(target);
    expect(publishedPortfolioSlug(slug, new Set([slug + '-unrelated']))).toBeNull();
    expect(publishedPortfolioSlug(slug, new Set())).toBeNull();
  });

  it('does not treat arbitrary keys as aliases', () => {
    expect(publishedPortfolioSlug('constructor', new Set())).toBeNull();
    expect(publishedPortfolioSlug('den', new Set(['den-aroma']))).toBeNull();
  });
});
