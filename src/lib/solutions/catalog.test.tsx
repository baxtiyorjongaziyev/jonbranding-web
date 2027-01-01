import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateMetadata, generateStaticParams } from '@/app/[lang]/xizmatlar/[solution]/page';
import SolutionPage from '@/components/solutions/solution-page';
import { getLocalizedPath, locales } from '@/lib/i18n/locale';
import { getPageAlternates } from '@/lib/seo';
import { getSalesContent } from '@/lib/sales-content';
import { getServiceFact } from '@/lib/service-pages/localized-facts';
import { solutionContent, solutionLinks, solutionPath, solutionSlugs } from './catalog';
import { servicePrice } from './price';

describe('Search intent pages', () => {
  it('enumerates the four distinct, linked solutions', () => {
    expect(generateStaticParams().map(p => p.solution)).toEqual(solutionSlugs);
    expect(new Set(solutionSlugs).size).toBe(4);
  });

  for (const lang of locales) {
    it(`shows each ${lang} offer, its proof, localized prices and matching structured data`, async () => {
      const headings = new Set<string>();
      const directory = await solutionLinks(lang);
      for (const solution of solutionSlugs) {
        const content = await solutionContent(lang, solution);
        const { copy, services, projects, packageId } = content;
        const path = solutionPath(solution);
        expect(directory).toContainEqual({ href: path, label: copy.link });
        const metadata = await generateMetadata({ params: Promise.resolve({ lang, solution }) });
        expect(metadata.alternates).toEqual(getPageAlternates(lang, path));
        expect(metadata.description).toEqual(copy.description);
        const doc = new DOMParser().parseFromString(
          renderToStaticMarkup(<SolutionPage lang={lang} slug={solution} content={content} />), 'text/html'
        );
        expect(doc.querySelectorAll('h1')).toHaveLength(1);
        expect(doc.querySelector('h1')?.textContent).toBe(copy.heading);
        headings.add(copy.heading);
        expect(doc.querySelectorAll('details')).toHaveLength(3);
        expect(doc.querySelector('[href="#prices"]')).toBeTruthy();
        expect(doc.querySelector('#prices')).toBeTruthy();
        expect(doc.querySelector('button[aria-haspopup="dialog"]')?.textContent).toBe(copy.cta);
        const json = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
        expect(json['@graph'][0].url).toBe(metadata.alternates?.canonical);
        expect(json['@graph'][2].mainEntity.map((v: {name: string}) => v.name)).toEqual(copy.faqs.map(f => f.q));
        const links = Array.from(doc.links, a => a.getAttribute('href'));
        expect(links.some(link => link?.startsWith('/uz/'))).toBe(false);
        for (const project of projects) {
          expect(links).toContain(getLocalizedPath(lang, '/portfolio/' + project.slug));
        }
        for (const id of services) {
          const item = getServiceFact(lang, id);
          expect(doc.querySelector('#prices')?.textContent).toContain(servicePrice(lang, item));
        }
        if (packageId) {
          const sales = getSalesContent(lang);
          const pkg = sales.packages.find(p => p.id === packageId)!;
          expect(doc.querySelector('#prices')?.textContent).toContain(pkg.price + ' ' + sales.ui.currency);
          expect(links).toContain(getLocalizedPath(lang, '/narxlar#packages'));
        }
      }
      expect(headings.size).toBe(4);
    });
  }
});
