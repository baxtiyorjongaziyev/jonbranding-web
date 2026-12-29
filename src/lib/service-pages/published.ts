import type { ServicePageContent } from '@/components/service-landing/types';
import type { Locale } from '@/lib/i18n/locale';
import { applyText } from '@/lib/website-copy';
import { formatAmount, renderRates, type PriceList, type RateId } from '@/lib/sales-content/catalog';
import { currentPrices, catalogRelease, shortAmount } from '@/lib/sales-content/published';
import type { CatalogRelease } from '@/lib/sales-content/editorial';
import type { ServicePageKey } from './i18n';

const links = new Map<string, RateId>([
  ['/xizmatlar/firmenniy-stil', 'visual-identity'], ['/xizmatlar/patent-kalkulyatori', 'trademark-search'],
  ['/xizmatlar/patent', 'trademark-search'], ['/xizmatlar/neyming', 'naming'],
  ['/xizmatlar/qadoq-dizayni', 'packaging'], ['/xizmatlar/logo-dizayni', 'logo'],
  ['/brand-strategy', 'brand-strategy'], ['/xizmatlar/brandbook', 'brandbook'],
]);

export function publishLanding(
  source: ServicePageContent, key: ServicePageKey, lang: Locale,
  prices: PriceList = currentPrices, release: CatalogRelease = catalogRelease,
): ServicePageContent {
  const page = applyText(source, release.copy?.[lang]?.[key]);
  const fill = (text: string) => renderRates(text, prices)
    .replaceAll('{logoShort}', shortAmount(prices.logo, lang));
  return {
    ...page,
    // Trademark search and the standard registration offer are different services.
    price: formatAmount(prices[key === 'patent' ? 'trademark-search' : key]),
    priceValue: prices[key === 'patent' ? 'trademark-standard' : key],
    related: page.related?.map(item => {
      const target = links.get(item.href);
      return target ? { ...item, price: item.price.replace(/\b\d{1,3}(?: \d{3})+\b/, formatAmount(prices[target])) } : item;
    }),
    deliverables: {
      ...page.deliverables, items: page.deliverables.items.map(item => ({
        ...item, title: fill(item.title), subtitle: fill(item.subtitle),
      })),
    },
    faqs: page.faqs.map(item => ({ q: fill(item.q), a: fill(item.a) })),
  };
}
