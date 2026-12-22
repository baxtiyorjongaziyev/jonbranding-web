/** Existing published four-language article families. English and Chinese share
 * a slug; UZ and RU each use their language-specific slug. */
const TRANSLATED_SLUGS = [
  ['brendni-ogrilikdan-himoya-qilish', 'zaschita-brenda-ot-krazhi-2026', 'how-to-protect-brand-from-theft-2026'],
  ['logotipni-patentlash-kechiktirib-bolmaydi-2026', 'registraciya-logotipa-kak-tovarnogo-znaka-2026', 'logo-trademark-registration-why-cant-wait-2026'],
  ['patentlash-narxi-qancha-2026', 'skolko-stoit-patent-2026', 'how-much-does-patent-cost-2026'],
  ['tezkor-patentlash-10-kunda-2026', 'uskorennaya-registraciya-tovarnogo-znaka-2026', 'expedited-trademark-registration-2026'],
  ['tovar-belgisini-royxatdan-otkazish-qollanma', 'rukovodstvo-po-registratsii-tovarnogo-znaka', 'trademark-registration-guide-uzbekistan-2026'],
  ['xalqaro-patentlash-madrid-tizimi-2026', 'mezhdunarodnaya-registraciya-madrid-2026', 'international-trademark-madrid-system-2026'],
] as const;

export function translatedBlogSlug(locale: string, slug: string): string {
  const family = TRANSLATED_SLUGS.find(([uz, ru, en]) => uz === slug || ru === slug || en === slug);
  return (locale === 'uz' ? family?.[0] : locale === 'ru' ? family?.[1] : locale === 'en' || locale === 'zh' ? family?.[2] : undefined) ?? slug;
}
