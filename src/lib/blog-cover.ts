// Blog maqolasi muqovasi: Sanity'da rasm bo'lmasa (blog avtomati rasm yuklamaydi),
// maqola mavzusiga mos lokal rasm tanlanadi. Natija har doim `next/image` qabul
// qiladigan manzil: lokal yo'l (`/images/...`) yoki ruxsat etilgan CDN.
//
// Muhim: o'z domenimizning to'liq URL'i (`https://www.jonbranding.uz/images/...`)
// `next.config.js` remotePatterns ro'yxatida yo'q — `/_next/image` uni 400 bilan
// rad etadi va rasm ko'rinmaydi. Shuning uchun bunday manzil lokal yo'lga aylantiriladi.

import { SITE_URL } from '@/lib/seo';

export const DEFAULT_BLOG_COVER = '/images/cms/brand-strategy-team.webp';

/** Blog avtomati klasteri (`relatedService`) bo'yicha muqova. */
const COVER_BY_SERVICE: Record<string, string> = {
  '/xizmatlar/logo-dizayni': '/images/cms/logo-design-showcase.webp',
  '/xizmatlar/qadoq-dizayni': '/images/cms/packaging-shelf.webp',
  '/xizmatlar/patent': '/images/cms/brand-strategy-chart.webp',
  '/xizmatlar/brandbook': '/images/cms/brandbook-guide.webp',
  '/xizmatlar/neyming': '/images/cms/naming-process.webp',
  '/xizmatlar/firmenniy-stil': '/images/cms/corporate-identity.webp',
  '/xizmatlar/posm-materiallar': '/images/cms/corporate-process.webp',
  '/xizmatlar/car-wrap-design': '/images/cms/portfolio/shirona/Brandbook_Page_44_Outdoor_advertisement.jpeg',
  '/xizmatlar/targeting': '/images/cms/targeting-cover.webp',
};

/** `relatedService` yo'q eski maqolalar uchun sarlavhadagi kalit so'z bo'yicha muqova. */
const COVER_BY_KEYWORD: Array<[RegExp, string]> = [
  [/targeting|targetolog|piksel|telegram ads|instagram reklama/i, COVER_BY_SERVICE['/xizmatlar/targeting']],
  [/posm|vobler|stoper|shelf|savdo nuqtasi|reklama material/i, COVER_BY_SERVICE['/xizmatlar/posm-materiallar']],
  [/avtomobil|car ?wrap|mashina/i, COVER_BY_SERVICE['/xizmatlar/car-wrap-design']],
  [/qadoq|etiketka|upakovka|dieline|packag/i, COVER_BY_SERVICE['/xizmatlar/qadoq-dizayni']],
  [/brendbuk|brandbook|guideline/i, COVER_BY_SERVICE['/xizmatlar/brandbook']],
  [/firma uslubi|firmenniy|korporativ uslub|identity/i, COVER_BY_SERVICE['/xizmatlar/firmenniy-stil']],
  [/patent|tovar belgi|madrid|mktu|trademark/i, COVER_BY_SERVICE['/xizmatlar/patent']],
  [/neyming|naming|brend nomi|nom tanla|kompaniya nomi/i, COVER_BY_SERVICE['/xizmatlar/neyming']],
  [/logotip|logo/i, COVER_BY_SERVICE['/xizmatlar/logo-dizayni']],
];

const ALLOWED_REMOTE = /^https:\/\/(cdn\.sanity\.io|images\.unsplash\.com|cdn\.prod\.website-files\.com)\//i;

/** Saqlangan rasm manzilini `next/image` uchun xavfsiz shaklga keltiradi, aks holda null. */
export function normalizeBlogImage(image?: string | null): string | null {
  const value = (image || '').trim();
  if (!value) return null;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  const ownOrigins = [SITE_URL, SITE_URL.replace('://www.', '://')];
  for (const origin of ownOrigins) {
    if (value.startsWith(`${origin}/`)) return value.slice(origin.length);
  }
  return ALLOWED_REMOTE.test(value) ? value : null;
}

export type BlogCoverInput = {
  image?: string | null;
  relatedService?: string | null;
  title?: string | null;
  keywords?: string[] | null;
};

/** Maqola muqovasi: o'z rasmi → xizmat bo'yicha → sarlavha bo'yicha → umumiy rasm. */
export function getBlogCoverImage(post: BlogCoverInput): string {
  const own = normalizeBlogImage(post.image);
  if (own) return own;
  const byService = post.relatedService ? COVER_BY_SERVICE[post.relatedService] : undefined;
  if (byService) return byService;
  const keywords = Array.isArray(post.keywords) ? post.keywords : [];
  const text = [post.title, ...keywords].filter((item) => typeof item === 'string').join(' ');
  for (const [pattern, cover] of COVER_BY_KEYWORD) {
    if (pattern.test(text)) return cover;
  }
  return DEFAULT_BLOG_COVER;
}

/** OG, Twitter va JSON-LD uchun to'liq URL. */
export function absoluteBlogImage(src: string): string {
  return src.startsWith('/') ? `${SITE_URL}${src}` : src;
}
