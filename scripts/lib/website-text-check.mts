// A redesign may rename or remove a text key. The site then drops the matching
// Studio edit without a trace, so the build compares both sides first.
import { containsPrice } from '../../src/lib/sales-content/editorial.ts';
import { permittedText, textFields } from '../../src/lib/website-copy.ts';
import { languages, type Language, type Locales } from './website-text-sources.mts';

type Texts = Partial<Record<Language, string>>;
export type TextGroup = { section: string; entries?: (Texts & { path: string; baseline?: Texts })[] };

export function checkWebsiteText(locales: Locales, groups: TextGroup[]) {
  // lost: edited in Studio, no longer in the code. ignored: the edit itself is not allowed.
  // unlisted: on the site, but the editor cannot find it in Studio.
  const lost: string[] = [];
  const ignored: string[] = [];
  const unlisted: string[] = [];
  for (const { section, entries } of groups) {
    const rows = entries ?? [];
    for (const lang of languages) {
      const source = locales[lang][section];
      const current = textFields(source);
      for (const { path, baseline, [lang]: value } of rows) {
        if (!value || value === baseline?.[lang] || value === current.get(path)) continue;
        const name = `${section}.${path} (${lang})`;
        if (!current.has(path)) lost.push(name);
        else if (!permittedText(source, { path, value })) ignored.push(name);
      }
    }
    const listed = new Set(rows.map(row => row.path));
    for (const [path, text] of textFields(locales.uz[section])) {
      if (!listed.has(path) && !containsPrice(text)) unlisted.push(`${section}.${path}`);
    }
  }
  return { lost, ignored, unlisted };
}
