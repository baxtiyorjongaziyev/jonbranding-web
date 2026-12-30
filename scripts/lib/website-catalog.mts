import { getSalesContent } from '../../src/lib/sales-content/index.ts';
import { getServicePage, SERVICE_PAGE_KEYS } from '../../src/lib/service-pages/i18n/index.ts';
import { catalogFields, containsPrice, type CatalogRelease } from '../../src/lib/sales-content/editorial.ts';
import { catalogRows, validatedPrices, type Rate } from '../../src/lib/sales-content/catalog.ts';
import { permittedText, type PublicEdits } from '../../src/lib/website-copy.ts';

export const catalogId = 'website-catalog';
export const stateId = 'websiteState';
export const languages = ['uz', 'ru', 'en', 'zh'] as const;
type Language = typeof languages[number];
type Group = 'sales' | typeof SERVICE_PAGE_KEYS[number];

const titles = {
  sales: 'Narxlar va taqdimot', logo: 'Logotip', brandbook: 'Brendbuk',
  'visual-identity': 'Firma uslubi', packaging: 'Qadoq dizayni', naming: 'Neyming', patent: 'Patent',
};
const sections: Group[] = ['sales', ...SERVICE_PAGE_KEYS];
const documentId = (section: Group) => 'web-catalog-' + section;
export const copyIds = sections.map(documentId);
export const base = getSalesContent('uz');
export const rates = catalogRows(base).map(row => ({ _type: 'websiteRate', _key: row.id, ...row }));

function sectionContent(lang: Language, section: Group) {
  return section === 'sales' ? getSalesContent(lang) : getServicePage(lang, section);
}

export function editorialDocuments() {
  return sections.map(section => {
    const fields = new Map(languages.map(lang => [lang, catalogFields(section, sectionContent(lang, section))]));
    const keys = new Set([...fields.values()].flatMap(values => [...values.keys()]));
    const entries = [...keys].map((path, index) => {
      const baseline = Object.fromEntries(languages.flatMap(lang => {
        const value = fields.get(lang)?.get(path);
        return value ? [[lang, value]] : [];
      }));
      return { _type: 'websiteTextRow', _key: 'row' + index, path, ...baseline, baseline };
    });
    if (!entries.length) throw Error('Missing public content for ' + section);
    return {
      _id: documentId(section), _type: 'websiteText', title: titles[section], catalogContent: true,
      section, entries,
    };
  });
}

type LiveEntry = Partial<Record<Language, string>> & { path: string; baseline?: Partial<Record<Language, string>> };
type Document = { _id: string; section: Group; entries: LiveEntry[] };

function changes(lang: Language, doc: Document) {
  const source = sectionContent(lang, doc.section);
  const allowed = catalogFields(doc.section, source);
  const seen = new Set<string>();
  return doc.entries.flatMap(entry => {
    const { path } = entry;
    const value = entry[lang];
    if (!value || value === entry.baseline?.[lang] || value === allowed.get(path)) return [];
    const patch = { path, value };
    if (seen.has(path) || !allowed.has(path) || containsPrice(value) || !permittedText(source, patch)) {
      throw Error('Invalid published text in ' + doc._id + ' (' + lang + ')');
    }
    seen.add(path);
    return [patch];
  });
}

export function approvedRelease(snapshot: {
  managed?: boolean; catalog?: { rates: Rate[] }; groups: Document[];
}): CatalogRelease {
  const { managed, catalog, groups } = snapshot;
  if (!managed && !catalog && !groups.length) return {};
  if (!managed || !catalog || groups.length !== sections.length) throw Error('Incomplete published catalog');
  const prices = validatedPrices(catalog.rates, base);
  const copy: Record<string, PublicEdits> = {};
  for (const section of sections) {
    const doc = groups.find(row => row._id === documentId(section) && row.section === section);
    if (!doc || !Array.isArray(doc.entries) || !doc.entries.length) throw Error('Missing text for ' + section);
    for (const lang of languages) {
      const edits = changes(lang, doc);
      if (edits.length) (copy[lang] ??= {})[section] = edits;
    }
  }
  return { prices, copy };
}
