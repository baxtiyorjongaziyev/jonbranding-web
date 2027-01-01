import { cache } from 'react';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { dictionaries, type Locale } from '@/lib/base-dictionary';
import { applyText, permittedText, type PublicEdits, type CopyPatch } from '@/lib/website-copy';
import { pageSections, type PageSection } from '@/lib/page-sections';
import { logger } from '@/lib/logger';

type CopyGroup = { _id: string; section: string; edits?: CopyPatch[] };
const ownFile = new Set<string>(pageSections);
const query = `*[_type == "websiteText" && !defined(catalogContent) && !(_id in path("drafts.**"))]{
  _id, section,
  "edits": entries[defined(@[$lang]) && (!defined(baseline[$lang]) || @[$lang] != baseline[$lang])]{
    path, "value": @[$lang]
  }
}`;

// Only edited fields cross the client boundary. A later release may change
// untouched defaults without having to overwrite an editor's translations.
export const getPublishedText = cache(async (lang: Locale): Promise<PublicEdits> => {
  const base = dictionaries[lang];
  if (!base) return {};
  try {
    const rows = await sanityFetch<CopyGroup[]>(query, { lang }, {
      tags: [SANITY_TAGS.all, SANITY_TAGS.text], revalidate: 3600,
    });
    return Object.fromEntries(rows.flatMap(({ _id, section, edits }) => {
      if (_id !== 'web-text-' + section || !Array.isArray(edits)) return [];
      // A page text lives in the file of its own page. `applyText` checks the edit there,
      // so the layout does not have to load every page's copy on each request.
      const changes = ownFile.has(section) ? edits
        : Object.hasOwn(base, section) ? edits.filter(edit => permittedText(base[section], edit)) : [];
      return changes.length ? [[section, changes]] : [];
    }));
  } catch (error) {
    logger.warn('Sanity website text unavailable', { error: String(error) });
    return {};
  }
});

/** Server twin of `usePublishedSection`: a page's own text with the Studio edits on top. */
export async function getPublishedSection<T>(lang: Locale, section: PageSection, content: T): Promise<T> {
  return applyText(content, (await getPublishedText(lang))[section]);
}
