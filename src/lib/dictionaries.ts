import { cache } from 'react';
import { dictionaries, dictionaryFor, type Locale } from '@/lib/base-dictionary';
import { getPublishedText } from '@/lib/data/website-text';

export type { Locale };

export const getDictionary = cache(async (locale: Locale) => {
  const safe = Object.hasOwn(dictionaries, locale) ? locale : 'uz';
  return dictionaryFor(safe, await getPublishedText(safe));
});
