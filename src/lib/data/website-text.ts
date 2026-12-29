import { cache } from 'react';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { dictionaries, type Locale } from '@/lib/base-dictionary';
import { permittedText, type PublicEdits, type CopyPatch } from '@/lib/website-copy';
import { logger } from '@/lib/logger';

type CopyGroup = { _id: string; section: string; edits?: CopyPatch[] };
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
      if (!Object.hasOwn(base, section) || _id !== 'web-text-' + section || !Array.isArray(edits)) return [];
      const changes = edits.filter(edit => permittedText(base[section], edit));
      return changes.length ? [[section, changes]] : [];
    }));
  } catch (error) {
    logger.warn('Sanity website text unavailable', { error: String(error) });
    return {};
  }
});
