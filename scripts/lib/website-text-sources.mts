// The checked-in text behind every Studio section, for the build check and new drafts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { containsPrice } from '../../src/lib/sales-content/editorial.ts';
import { textFields } from '../../src/lib/website-copy.ts';
import type { PageSection } from '../../src/lib/page-sections.ts';

export const languages = ['uz', 'ru', 'en', 'zh'] as const;
export type Language = typeof languages[number];
export type Locales = Record<Language, Record<string, unknown>>;

const json = (file: string) => JSON.parse(readFileSync(join(process.cwd(), 'src/locales', file + '.json'), 'utf8'));

export const pageTexts = (lang: Language) => ({
  targetingPage: json('targeting-' + lang),
  targetingReport: json('resources/targeting')[lang],
  posmPage: json('posm-' + lang),
  posmShelf: json('resources/shelf')[lang],
  solutionPages: { ...json('solutions/sectors/' + lang), ...json('solutions/packages/' + lang) },
  solutionLabels: json('solutions/ui')[lang],
  relatedSolutions: json('solutions/related/' + lang),
  serviceGoals: json('service-goals-' + lang),
  namingChecklist: json('resources/naming')[lang],
  patentCheck: json('resources/patent-check')[lang],
  printCheck: json('resources/print-check')[lang],
}) satisfies Record<PageSection, unknown>;

export const publicTexts = () => Object.fromEntries(languages.map(lang =>
  [lang, { ...json(lang), ...pageTexts(lang) }])) as Locales;

/** One Studio document. Sums have their own fields, so a text with a price gets no row. */
export function textDocument(locales: Locales, section: string, title: unknown) {
  const content = languages.map(lang => [lang, textFields(locales[lang][section])] as const);
  const paths = [...content[0][1].keys()]
    .filter(path => !content.some(([, fields]) => containsPrice(fields.get(path) ?? '')));
  const entries = paths.map((path, index) => {
    const values = Object.fromEntries(content.filter(([, fields]) => fields.has(path))
      .map(([lang, fields]) => [lang, fields.get(path)]));
    return { _type: 'websiteTextRow', _key: 'text' + index, path, ...values, baseline: values };
  });
  if (!entries.length) throw Error('Missing source for public section ' + section);
  return { _id: 'web-text-' + section, _type: 'websiteText', section, title, entries };
}
