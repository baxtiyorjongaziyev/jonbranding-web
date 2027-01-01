import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pageTexts, publicTexts, textDocument, languages } from '../../scripts/lib/website-text-sources.mts';
import titles from '../../scripts/lib/public-copy-groups.json';
import NamingPage from '@/app/[lang]/xizmatlar/neyming/page';
import PackagingPage from '@/app/[lang]/xizmatlar/qadoq-dizayni/page';
import PosmPage from '@/app/[lang]/xizmatlar/posm-materiallar/page';
import SolutionRoute, { generateMetadata as solutionMetadata } from '@/app/[lang]/xizmatlar/[solution]/page';
import TargetingPage from '@/app/[lang]/xizmatlar/targeting/page';
import { WebsiteText } from '@/components/website-text';
import { getPublishedText } from '@/lib/data/website-text';
import { dictionaryFor } from '@/lib/base-dictionary';
import { sanityFetch } from '@/sanity/lib/client';
import { containsPrice } from '@/lib/sales-content/editorial';
import { pageSections, type PageSection } from './page-sections';
import { solutionDirectory } from './solutions/catalog';
import { textFields, type CopyPatch } from './website-copy';

vi.unmock('@/lib/data/website-text');
vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'sanity', text: 'sanity:text' }, sanityFetch: vi.fn(),
}));
vi.mock('@/lib/service-pages/works', () => ({ fetchServiceWorks: async () => [] }));
vi.mock('@/components/sections/topic-links', () => ({ default: () => null }));

const publish = (section: PageSection, edits: CopyPatch[]) =>
  vi.mocked(sanityFetch).mockResolvedValue([{ _id: 'web-text-' + section, section, edits }]);
const params = { params: Promise.resolve({ lang: 'uz' }) };
const solution = { params: Promise.resolve({ lang: 'uz' as const, solution: 'neyming-va-logotip' as const }) };

// The layout gives the same edits to client components through this provider.
async function html(page: ReactNode) {
  return renderToStaticMarkup(<WebsiteText lang="uz" edits={await getPublishedText('uz')}>{page}</WebsiteText>);
}

beforeEach(() => void vi.mocked(sanityFetch).mockReset().mockResolvedValue([]));

describe('page texts edited in Studio', () => {
  it.each<[PageSection, string, () => Promise<ReactNode>]>([
    ['targetingPage', 'hero.title', () => TargetingPage(params)],
    ['targetingReport', 'title', () => TargetingPage(params)],
    ['targetingReport', 'link', () => TargetingPage(params)],
    ['posmPage', 'hero.title', () => PosmPage(params)],
    ['posmShelf', 'variants.0.1', () => PosmPage(params)],
    ['solutionPages', 'neyming-va-logotip.faqs.0.q', () => SolutionRoute(solution)],
    ['solutionLabels', 'questions', () => SolutionRoute(solution)],
    ['relatedSolutions', 'naming.title', () => NamingPage(params)],
    ['serviceGoals', 'options.naming.0', () => NamingPage(params)],
    ['namingChecklist', 'items.0.0', () => NamingPage(params)],
    ['patentCheck', 'form.naming', () => NamingPage(params)],
    ['printCheck', 'points.0', () => PackagingPage(params)],
  ])('shows an edited %s text (%s)', async (section, path, page) => {
    const value = 'Studio’dagi yangi matn';
    expect(await html(await page())).not.toContain(value);
    publish(section, [{ path, value }]);
    expect(await html(await page())).toContain(value);
  });

  it('keeps calculated prices, and the original text when a price token is lost', async () => {
    const path = 'faq.items.0.answer';
    publish('targetingPage', [{ path, value: 'Standart {standardPrice} {currency}, Premium {premiumPrice} {currency}, VIP {vipPrice} {currency}. Yangi izoh.' }]);
    expect(await html(await TargetingPage(params))).toContain('Standart 3 600 000 so‘m, Premium 6 000 000 so‘m, VIP 8 400 000 so‘m. Yangi izoh.');
    publish('targetingPage', [{ path, value: 'Narxsiz javob' }, { path: 'missing', value: 'Begona matn' }]);
    const page = await html(await TargetingPage(params));
    expect(page).not.toContain('Narxsiz javob');
    expect(page).not.toContain('Begona matn');
  });

  it('updates the Google description and the links on other pages', async () => {
    publish('solutionPages', [
      { path: 'neyming-va-logotip.description', value: 'Yangi tavsif' },
      { path: 'neyming-va-logotip.link', value: 'Yangi havola' },
    ]);
    expect((await solutionMetadata(solution)).description).toBe('Yangi tavsif');
    expect((await solutionDirectory('uz')).links.map(link => link.label)).toContain('Yangi havola');
  });

  it('does not rebuild the shared dictionary for a page text', () => {
    expect(dictionaryFor('uz', { posmPage: [{ path: 'hero.title', value: 'Yangi' }] })).toBe(dictionaryFor('uz'));
  });
});

describe('Studio documents for page texts', () => {
  const locales = publicTexts();

  it.each(pageSections)('offers %s in four languages without prices or contacts', (section) => {
    expect(Object.keys(titles)).toContain(section);
    const { entries } = textDocument(locales, section, section);
    // Nothing on the page is left out except sums and the phone example.
    const all: string[] = [];
    JSON.stringify(locales.uz[section], (_key, value) => {
      if (typeof value === 'string') all.push(value);
      return value;
    });
    const offered = new Set(entries.map(entry => (entry as Record<string, unknown>).uz));
    expect(all.filter(text => !offered.has(text) && !containsPrice(text))).toEqual([]);
    for (const entry of entries) {
      for (const lang of languages) expect((entry as Record<string, unknown>)[lang], entry.path).toBeTruthy();
      expect(containsPrice(JSON.stringify(entry))).toBe(false);
    }
    expect(JSON.stringify(entries)).not.toContain('+998');
  });

  it('keeps partner bonuses and internal sales material out of Studio', () => {
    expect(textDocument(locales, 'affiliate', '').entries.filter(row => row.path.includes('bonusNaming'))).toEqual([]);
    expect(Object.keys(titles)).not.toEqual(expect.arrayContaining(['productBook']));
    expect(Object.keys(titles)).not.toEqual(expect.arrayContaining(['salesBook']));
  });

  it('uses section names that the shared dictionary does not have', () => {
    const uz = JSON.parse(readFileSync('src/locales/uz.json', 'utf8'));
    expect(Object.keys(pageTexts('uz')).sort()).toEqual([...pageSections].sort());
    expect(pageSections.filter(section => section in uz)).toEqual([]);
    expect(textFields(uz).size).toBeGreaterThan(0);
  });

  // A redesigned page may import its locale file again and forget the Studio edits.
  it('reads a page text only together with its Studio edits', () => {
    const source = /^import (?!type\b).*['"]@\/locales\/(?:targeting-|posm-|service-goals-|solutions\/|resources\/)/m;
    const files = (readdirSync('src', { recursive: true }) as string[])
      .filter(file => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file));
    const direct = files.filter(file => {
      const code = readFileSync(join('src', file), 'utf8');
      return source.test(code) && !/PublishedSection\(|section="/.test(code);
    }).map(file => file.replaceAll('\\', '/'));
    // The chat assistant matches orders by the original offer names.
    expect(direct).toEqual(['lib/oisha-offers.ts']);
  });
});
