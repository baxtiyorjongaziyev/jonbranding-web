import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import BeforeAfter from './before-after';

function renderCases(slugs: string[]) {
  return renderToStaticMarkup(
    <BeforeAfter
      lang="ru"
      dictionary={{ viewCase: '{brand}' }}
      publishedSlugs={new Set(slugs)}
      comparisons={[{ brand: 'Savod', oldImg: '/old.jpg', newImg: '/new.jpg', order: 0 }]}
    />
  );
}

describe('Before/after portfolio cases', () => {
  it('keeps CMS imagery only for published cases and hides the section when all are unpublished', () => {
    expect(renderCases(['savod'])).toContain('/ru/portfolio/savod');
    expect(renderCases(['savod'])).toContain('new.jpg');
    expect(renderCases(['savod-unrelated'])).toBe('');
    expect(renderCases([])).toBe('');
  });

  it.each([
    ['Den Aroma', 'den-aroma-brend-transformatsiyasi'],
    ['Fidda by Sevara', 'fidda-by-sevara-kumush-brendi'],
  ])('links %s to the published canonical URL only', (name, slug) => {
    const html = renderCases([slug]);
    expect(html).toContain(name);
    expect(html).toContain(`href="/ru/portfolio/${slug}"`);
    expect(html).not.toContain('Savod');
    expect(html).not.toContain('Boyarin');
  });
});
