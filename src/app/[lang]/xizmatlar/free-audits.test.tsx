import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { getLocalizedPath, locales } from '@/lib/i18n/locale';
import { fetchPortfolioList } from '@/lib/data/portfolio';
import { FALLBACK_PORTFOLIO } from '@/lib/portfolio-fallbacks';
import { getSalesFlow } from '@/lib/sales-flow';
import LogoPage from './logo-dizayni/page';
import NamingPage from './neyming/page';
import PackagingPage from './qadoq-dizayni/page';

vi.mock('@/lib/data/portfolio', () => ({ fetchPortfolioList: vi.fn(async () => []) }));
vi.mock('@/components/sections/topic-links', () => ({ default: () => null }));

// Uzbek/Russian use the shared landing, English/Chinese use separate service pages.
describe.each(locales)('free audit offers in %s', (lang) => {
  it('only links the related Rash Milk case while published', async () => {
    const params = Promise.resolve({ lang });
    const href = getLocalizedPath(lang, '/portfolio/rashmilk');
    const relatedLinks = async () => {
      const html = renderToStaticMarkup(await PackagingPage({ params }));
      const page = new DOMParser().parseFromString(html, 'text/html');
      return page.querySelector('[aria-labelledby="related-solutions"]');
    };
    vi.mocked(fetchPortfolioList).mockResolvedValueOnce(FALLBACK_PORTFOLIO.uz.filter(p => p.slug === 'rashmilk'));
    expect((await relatedLinks())?.querySelector(`a[href="${href}"]`)).toBeTruthy();
    const unpublished = await relatedLinks();
    expect(unpublished?.querySelector(`a[href="${href}"]`)).toBeNull();
    expect(unpublished?.textContent).not.toContain('Rash Milk');
    expect(unpublished?.querySelector('a[href$="/xizmatlar/oziq-ovqat-qadoqlari"]')).toBeTruthy();
  });

  it.each([
    ['logo', LogoPage],
    ['naming', NamingPage],
    ['packaging', PackagingPage],
  ] as const)('renders only the relevant %s offer before hydration', async (kind, Page) => {
    const offers = getSalesFlow(lang).freeOffers;
    const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ lang }) }));
    const page = new DOMParser().parseFromString(html, 'text/html');
    const sections = page.querySelectorAll('#free-offer');
    expect(sections).toHaveLength(1);
    const section = sections[0];
    expect(section.querySelector('strong')?.textContent).toBe(offers.price);
    expect(section.querySelector('h2')?.textContent).toBe(offers[kind].title);
    expect(section.querySelector('button[aria-haspopup="dialog"]')?.textContent).toBe(offers[kind].cta);
    expect(section.textContent).toContain(offers[kind].note);
  });
});
