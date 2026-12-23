import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import AtServices from '@/components/sections/at-services';
import { getDictionary } from '@/lib/dictionaries';
import { locales } from '@/lib/i18n/locale';
import ServicesPage from './page';

vi.mock('@gsap/react', () => ({ useGSAP: () => {} }));
vi.mock('gsap', () => ({ default: { registerPlugin: () => {} } }));
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: {} }));
vi.mock('@/components/sections/at-marquee', () => ({ default: () => null }));
vi.mock('@/components/sections/at-manifesto', () => ({ default: () => null }));
vi.mock('@/components/sections/at-final-cta', () => ({ default: () => null }));

describe('service discovery in the server HTML', () => {
  it.each(locales)('connects home, overview and localized services (%s)', async (lang) => {
    const prefix = lang === 'uz' ? '' : `/${lang}`;
    const dictionary = await getDictionary(lang);
    const label = dictionary.sitemapPage.links.services_prices;
    const home = renderToStaticMarkup(
      <AtServices lang={lang} onOpen={() => {}} dictionary={{ services_overview_link: label }} />,
    );
    expect(home).toContain(`href="${prefix}/xizmatlar"`);
    expect(home).toContain(label);
    expect(home).not.toContain('href="/uz/');

    const html = renderToStaticMarkup(await ServicesPage({ params: Promise.resolve({ lang }) }));
    const page = new DOMParser().parseFromString(html, 'text/html');
    const diagnostic = page.querySelector('#free-offer a');
    expect(diagnostic?.getAttribute('href')).toBe(`${prefix}/diagnostika?source=free_diagnostics_xizmatlar`);
    expect(diagnostic?.textContent).toBe(dictionary.salesFlow.freeOffers.diagnostics.cta);
    for (const slug of [
      'neyming', 'logo-dizayni', 'firmenniy-stil', 'brandbook', 'qadoq-dizayni',
      'veb-sayt', 'targeting', 'car-wrap-design', 'posm-materiallar',
    ]) {
      const cards = page.querySelectorAll(`a[href="${prefix}/xizmatlar/${slug}"]`);
      expect(cards).toHaveLength(1);
      expect(cards[0].querySelector('h2')?.textContent?.trim()).toBeTruthy();
    }
    const strategy = lang === 'uz' || lang === 'ru' ? '/brand-strategy' : '/narxlar#service-brand-strategy';
    const trademark = lang === 'uz' || lang === 'ru' ? '/xizmatlar/patent' : '/narxlar#service-trademark-search';
    expect(page.querySelector(`a[href="${prefix}${trademark}"]`)).toBeTruthy();
    expect(page.querySelector(`a[href="${prefix}${strategy}"]`)).toBeTruthy();
    expect(page.querySelector(`a[href="${prefix}/xizmatlar"]`)).toBeNull();

    const jsonLd = page.querySelector('script[type="application/ld+json"]');
    const graph = JSON.parse(jsonLd!.textContent!)['@graph'];
    const trail = graph.find((node: { '@type': string }) => node['@type'] === 'BreadcrumbList');
    expect(trail.itemListElement).toHaveLength(2);
    expect(trail.itemListElement[1].item).toBe(`https://www.jonbranding.uz${prefix}/xizmatlar`);
  });
});
