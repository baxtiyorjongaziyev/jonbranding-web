// Blog maqolasi muqovasi: hamma maqola bitta uslubdagi tayyor muqova oladi
// (oq fon, siyoh belgi, ko'k aksent). Rasmlar `scripts/generate-blog-covers.mjs`
// bilan chiziladi va `public/images/blog-covers/` da turadi — 1200x630 PNG,
// shuning uchun havola ulashilganda ham aynan shu rasm ko'rinadi.
//
// AI muqova: blog avtomati maqolaga fotosuratga o'xshash muqova yuklagan bo'lsa (Sanity
// `coverImage`, src/lib/blog-autopilot/cover.ts), o'sha ko'rsatiladi. Quyidagi chizma to'plam — zaxira.
//
// Zaxirani tanlash qoidasi: maqola xizmati (yoki sarlavhadagi kalit so'z) → belgi,
// slug → shu belgining variantlaridan biri. Qo'lda rasm tanlash kerak emas:
// yangi maqola ham, eski maqola ham shu qoida bilan muqova oladi.
//
// Muhim: o'z domenimizning to'liq URL'i (`https://www.jonbranding.uz/images/...`)
// `next.config.js` remotePatterns ro'yxatida yo'q — `/_next/image` uni 400 bilan
// rad etadi. Shuning uchun bunday manzil `normalizeBlogImage` da lokal yo'lga aylantiriladi.

import { SITE_URL } from '@/lib/seo';

export const BLOG_COVER_DIR = '/images/blog-covers';
export const BLOG_COVER_VARIANTS = 8;
export const BLOG_COVER_WIDTH = 1200;
export const BLOG_COVER_HEIGHT = 630;
export const GENERAL_COVER_KEY = 'general';

/** Blog avtomati klasteri (`relatedService`) bo'yicha muqova belgisi. */
const COVER_KEY_BY_SERVICE: Record<string, string> = {
  '/xizmatlar/logo-dizayni': 'logo-dizayni',
  '/xizmatlar/qadoq-dizayni': 'qadoq-dizayni',
  '/xizmatlar/patent': 'patent',
  '/xizmatlar/brandbook': 'brandbook',
  '/xizmatlar/neyming': 'neyming',
  '/xizmatlar/firmenniy-stil': 'firmenniy-stil',
  '/xizmatlar/posm-materiallar': 'posm-materiallar',
  '/xizmatlar/car-wrap-design': 'car-wrap-design',
  '/xizmatlar/targeting': 'targeting',
};

export const BLOG_COVER_KEYS = [...Object.values(COVER_KEY_BY_SERVICE), GENERAL_COVER_KEY];

/** `relatedService` yo'q eski maqolalar uchun sarlavhadagi kalit so'z bo'yicha belgi. */
const COVER_KEY_BY_KEYWORD: Array<[RegExp, string]> = [
  [/targeting|targetolog|piksel|telegram ads|instagram reklama|таргет|定向/i, 'targeting'],
  [/posm|vobler|stoper|shelf|savdo nuqtasi|reklama material/i, 'posm-materiallar'],
  [/avtomobil|car ?wrap|mashina|автомоб/i, 'car-wrap-design'],
  [/qadoq|etiketka|upakovka|dieline|packag|упаков|包装/i, 'qadoq-dizayni'],
  [/brendbuk|brandbook|guideline|брендбук/i, 'brandbook'],
  [/firma uslubi|firmenniy|korporativ uslub|identity|фирменн/i, 'firmenniy-stil'],
  [/patent|tovar belgi|madrid|mktu|trademark|товарн|商标/i, 'patent'],
  [/neyming|naming|brend nomi|nom tanla|kompaniya nomi|нейминг|命名/i, 'neyming'],
  [/logotip|logo|логотип/i, 'logo-dizayni'],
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
  /** Avtomat generatsiya qilgan muqova (Sanity CDN URL). */
  generatedCover?: string | null;
  slug?: string | null;
  relatedService?: string | null;
  title?: string | null;
  keywords?: string[] | null;
};

/** Maqola qaysi belgi bilan chiqadi: xizmat bo'yicha → sarlavha bo'yicha → umumiy. */
export function getBlogCoverKey(post: BlogCoverInput): string {
  if (post.slug === 'kompaniya-va-mahsulot-nomi') return 'neyming';
  if (post.slug === 'avtomobilni-toliq-yoki-qisman-brendlash') return 'car-wrap-design';
  const byService = post.relatedService ? COVER_KEY_BY_SERVICE[post.relatedService] : undefined;
  if (byService) return byService;
  const keywords = Array.isArray(post.keywords) ? post.keywords : [];
  const text = [post.title, ...keywords].filter((item) => typeof item === 'string').join(' ');
  for (const [pattern, key] of COVER_KEY_BY_KEYWORD) {
    if (pattern.test(text)) return key;
  }
  return GENERAL_COVER_KEY;
}

/** Matndan barqaror son (FNV-1a): bir xil slug har doim bir xil variantni beradi. */
function stableHash(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

const SANITY_IMAGE = /^https:\/\/cdn\.sanity\.io\/images\//i;

/** Maqola muqovasi: avtomat generatsiya qilgan surat, bo'lmasa yagona uslubdagi chizma zaxira. */
export function getBlogCoverImage(post: BlogCoverInput): string {
  const generated = (post.generatedCover || '').trim();
  if (SANITY_IMAGE.test(generated)) return generated;
  // The shop guide uses the published Zayyan project shown in the article.
  if (post.slug === 'dokonga-nom-tanlash' && post.image && SANITY_IMAGE.test(post.image)) {
    // Image references return the bare URL. Keep the same published rendition.
    return post.image.includes('?') ? post.image : post.image + '?w=1200&auto=format';
  }
  const seed = (post.slug || post.title || '').trim().toLowerCase();
  const variant = (stableHash(seed) % BLOG_COVER_VARIANTS) + 1;
  return `${BLOG_COVER_DIR}/${getBlogCoverKey(post)}-${variant}.png`;
}

/** OG, Twitter va JSON-LD uchun to'liq URL; Sanity surati 1200x630 JPEG qilib kesiladi. */
export function absoluteBlogImage(src: string): string {
  if (src.startsWith('/')) return `${SITE_URL}${src}`;
  if (SANITY_IMAGE.test(src) && !src.includes('?')) {
    return `${src}?w=${BLOG_COVER_WIDTH}&h=${BLOG_COVER_HEIGHT}&fit=crop&fm=jpg&q=82`;
  }
  return src;
}
