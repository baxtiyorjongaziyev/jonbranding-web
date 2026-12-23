import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import { getSalesFlow } from '@/lib/sales-flow';
import LogoPage from './logo-dizayni/page';
import NamingPage from './neyming/page';
import PackagingPage from './qadoq-dizayni/page';

vi.mock('@/lib/service-pages/works', () => ({ fetchServiceWorks: async () => [] }));
vi.mock('@/components/sections/topic-links', () => ({ default: () => null }));

// Uzbek/Russian use the shared landing, English/Chinese use separate service pages.
describe.each(locales)('free audit offers in %s', (lang) => {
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
