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
    expect(html).toContain('application/ld+json');
    expect(html).toContain(content.faqs[0].q);
  });
});
