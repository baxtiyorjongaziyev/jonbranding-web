/** Public Uzbek and Russian counterparts with older, language-specific slugs. */
const TRANSLATED_SLUGS = [
  ['brendni-ogrilikdan-himoya-qilish', 'zaschita-brenda-ot-krazhi-2026'],
  ['logotipni-patentlash-kechiktirib-bolmaydi-2026', 'registraciya-logotipa-kak-tovarnogo-znaka-2026'],
  ['patentlash-narxi-qancha-2026', 'skolko-stoit-patent-2026'],
  ['tezkor-patentlash-10-kunda-2026', 'uskorennaya-registraciya-tovarnogo-znaka-2026'],
  ['tovar-belgisini-royxatdan-otkazish-qollanma', 'rukovodstvo-po-registratsii-tovarnogo-znaka'],
  ['xalqaro-patentlash-madrid-tizimi-2026', 'mezhdunarodnaya-registraciya-madrid-2026'],
] as const;

export function translatedBlogSlug(locale: string, slug: string): string {
  const pair = TRANSLATED_SLUGS.find(([uz, ru]) => uz === slug || ru === slug);
  return (locale === 'uz' ? pair?.[0] : locale === 'ru' ? pair?.[1] : undefined) ?? slug;
}
