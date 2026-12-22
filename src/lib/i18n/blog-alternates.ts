import { getLocalizedAbsoluteUrl, locales, type Locale } from './locale';
import { translatedBlogSlug } from './blog-slugs';

export type BlogVariant = { slug: string; lang: string };

export function blogCandidateSlugs(slug: string): string[] {
  return Array.from(new Set([slug, ...locales.map(locale => translatedBlogSlug(locale, slug))]));
}

/** Only pair known, language-correct aliases. Unexpected published aliases keep
 * their own family rather than emitting two hreflang URLs for one language.
 * Shared-slug articles (including non-UZ translations) still group normally. */
export function blogFamilyKey({ slug, lang }: BlogVariant): string {
  const uzSlug = translatedBlogSlug('uz', slug);
  if (slug !== translatedBlogSlug(lang, slug)) {
    return JSON.stringify(['alias', lang, slug]);
  }
  return JSON.stringify(['article', uzSlug]);
}

export function blogAlternateLanguages(baseUrl: string, records: readonly BlogVariant[], current: BlogVariant) {
  const group = blogFamilyKey(current);
  const byLocale = new Map<Locale, string>();
  for (const record of records) {
    if (!record.slug || !locales.includes(record.lang as Locale) || blogFamilyKey(record) !== group) continue;
    byLocale.set(record.lang as Locale, record.slug);
  }
  // The caller has verified this page exists. Always include its self-reference.
  if (locales.includes(current.lang as Locale) && current.slug) {
    byLocale.set(current.lang as Locale, current.slug);
  }
  const entries = locales.flatMap<[string, string]>(locale => {
    const slug = byLocale.get(locale);
    return slug ? [[locale, getLocalizedAbsoluteUrl(baseUrl, locale, '/blog/' + slug)]] : [];
  });
  // Locale order starts with UZ; without UZ the first actual locale is shared.
  return Object.fromEntries(entries.length ? [...entries, ['x-default', entries[0][1]]] : entries);
}
