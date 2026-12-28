import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import HomeComponent from '@/components/home-component';
import AtServices from './at-services';
import AtPriceStrip from './at-price-strip';
import { getDictionary } from '@/lib/dictionaries';
import { locales } from '@/lib/i18n/locale';
import FreeOffer from './free-offer';

vi.mock('@gsap/react', () => ({ useGSAP: () => {} }));
vi.mock('gsap', () => ({ default: { registerPlugin: () => {} } }));
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: {} }));

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');

describe.each(locales)('diagnostic offer in %s', (lang) => {
  const prefix = lang === 'uz' ? '' : `/${lang}`;

  it('leads from an article to the localized diagnostic with its own source', () => {
    const page = parse(renderToStaticMarkup(<FreeOffer kind="diagnostics" placement="blog" lang={lang} />));
    expect(page.querySelector('#free-offer a')?.getAttribute('href')).toBe(`${prefix}/diagnostika?source=free_diagnostics_blog`);
  });

  it('stands on the home page between the prices and the solutions', async () => {
    const dictionary = await getDictionary(lang);
    const page = parse(renderToStaticMarkup(
      <HomeComponent
        lang={lang}
        dictionary={dictionary as never}
        servicesAndPrices={
          <>
            <AtServices lang={lang} dictionary={dictionary.atelier} />
            <AtPriceStrip lang={lang} dictionary={dictionary.priceStrip} />
          </>
        }
        solutions={<p id="solutions" />}
      />,
    ));
    const offers = page.querySelectorAll('#free-offer');
    expect(offers).toHaveLength(1);
    const pattern = offers[0].querySelector('img[src="/images/pricing/price-print.svg"]');
    expect(pattern?.getAttribute('loading')).toBe('lazy');
    expect(pattern?.getAttribute('alt')).toBe('');
    expect(offers[0].querySelector('ellipse')).toBeNull();
    expect(offers[0].querySelector('a')?.getAttribute('href')).toBe(`${prefix}/diagnostika?source=free_diagnostics_bosh_sahifa`);
    expect(page.querySelectorAll('#xizmat .service-row')).toHaveLength(3);
    const prices = page.querySelector(`a[href="${prefix}/narxlar#service-logo"]`)!;
    expect(prices.compareDocumentPosition(offers[0])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(offers[0].compareDocumentPosition(page.querySelector('#solutions')!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
