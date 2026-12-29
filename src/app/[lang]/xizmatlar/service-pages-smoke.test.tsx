import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import { getDictionary } from '@/lib/dictionaries';
import LogoPage from './logo-dizayni/page';
import BrandbookPage from './brandbook/page';
import CorporateStylePage from './firmenniy-stil/page';
import PackagingPage from './qadoq-dizayni/page';
import NamingPage from './neyming/page';
import PatentPage from './patent/page';
import { currentPrices } from '@/lib/sales-content/published';
import { getServicePage } from '@/lib/service-pages/i18n';

vi.mock('@/lib/service-pages/works', () => ({ fetchServiceWorks: async () => [] }));
vi.mock('@/components/sections/topic-links', () => ({ default: () => null }));

const pages = [
  ['logo', LogoPage],
  ['brandbook', BrandbookPage],
  ['visual-identity', CorporateStylePage],
  ['packaging', PackagingPage],
  ['naming', NamingPage],
  ['patent', PatentPage],
] as const;

describe.each(locales)('service pages render in %s', (lang) => {
  it.each(pages)('%s renders without errors', async (key, Page) => {
    const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ lang }) }));
    const content = getServicePage(lang, key);

    const dictionary = await getDictionary(lang);
    expect(html).toContain(dictionary.serviceLanding.lead.submit);
    expect(html).toContain(content.hero.title);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph'];
    const service = graph.find((item: { '@type': string }) => item['@type'] === 'Service');
    const offers = Array.isArray(service.offers) ? service.offers : [service.offers];
    const amounts = key === 'patent'
      ? [currentPrices['trademark-search'], currentPrices['trademark-standard'], currentPrices['trademark-express']]
      : [content.priceValue];
    expect(offers.map((item: { price: string }) => Number(item.price))).toEqual(amounts);
    for (const offer of offers) expect(offer.priceCurrency).toBe('UZS');
    expect(html).toContain(content.faqs[0].q);
  });
});
