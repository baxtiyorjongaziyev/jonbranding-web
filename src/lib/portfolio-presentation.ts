import { publicPortfolioResults } from '@/lib/portfolio-evidence';
import { correctPortfolioProject } from '@/lib/portfolio-corrections';
import { sanitizePortfolioProject } from '@/lib/sanitize-portfolio-content';
import type { PortfolioProject } from '@/lib/portfolio-fallbacks';

// Existing project gallery, inspected 2026-10-10. Apply only to the unsuitable
// old promotional cover, so future CMS cover changes retain precedence.
const PERFONA_LOGO = 'https://cdn.sanity.io/images/h6ymmj0v/production/d7530f34143051ec24f70aa445b713ad880bd933-1280x720.jpg';

export function optimizeSanityUrl(url?: string, width = 1200, quality = 75): string {
  if (!url || typeof url !== 'string' || !url.startsWith('https://cdn.sanity.io/')) return url || '';
  const base = url.split('?')[0];
  return `${base}?w=${width}&q=${quality}&auto=format`;
}

const CANONICAL_SHORT_TITLES: Record<string, string> = {
  'yasira': 'Yasira',
  'yasira-gozallik-va-tozalik': 'Yasira',
  'feel-it': 'Feel It',
  'feel-it-sat-uchun-logo': 'Feel It',
  'enros': 'Enros',
  'geonest': 'Geonest Engineering',
  'sarmilk': 'Sarmilk',
  'sarmilk-brend-identikasini-yaratish': 'Sarmilk',
  'shirona': 'Shirona Café & Bakery',
  'revo': 'Revo',
  'savod': 'SAVOD',
  'savod-rebrending-keys': 'SAVOD',
  'rashmilk': 'Rash Milk',
  'boyarin': 'Boyarin',
  'petron-polymer-brendini-yaratish': 'Petron Polymer',
  'bekmarket-zayyan-naming-branding': 'Zayyan',
  'arfadel': 'Arfadel',
  'fidda': 'FIDDA by Sevara',
  'fidda-by-sevara-kumush-brendi': 'FIDDA by Sevara',
  'den-aroma': 'Den Aroma',
  'den-aroma-brend-transformatsiyasi': 'Den Aroma',
  'jafiko-light-brend-identifikatsiyasi': 'Jafiko Light',
  'prime-fit-brend-identikasi': 'Prime Fit',
  'bodomchi-brend-aydentikasi': 'Bodomchi',
  'rutera-brending-va-patent': 'Rutera',
  'sofmir-mebel-aksessuarlari-brendingi': 'Sofmir',
  'velzo-brend-tizimi': 'Velzo',
  'r-studio-brend-logotipi': 'R Studio',
  'perfona-logotip-va-brending': 'Perfona',
  'diletta': 'Diletta',
  'muborak': 'Muborak Club',
};

export const CATEGORY_LABEL_MAP: Record<string, string> = {
  'brand-strategy': 'Brend-strategiya',
  'logo-design': 'Logotip dizayni',
  'brandbook': 'Brendbuk',
  'corporate-style': 'Firma uslubi',
  'packaging': 'Qadoq dizayni',
  'naming': 'Neyming',
};

export function cleanPortfolioTitle(title?: string, client?: string, slug?: string): string {
  if (!title) return client || '';

  if (slug) {
    const canonical = CANONICAL_SHORT_TITLES[slug] || Object.entries(CANONICAL_SHORT_TITLES).find(([key]) => slug === key || slug.startsWith(`${key}-`))?.[1];
    if (canonical && (title.toLowerCase().includes(canonical.toLowerCase()) || title.length > 40)) {
      return canonical;
    }
  }

  // 1. Emojilarni tozalash
  let clean = title.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').trim();

  // 2. Ijtimoiy tarmoq minnatdorchilik xabari yoki uzun matnlar (masalan Yasira keysi)
  if (clean.length > 45 && (clean.toLowerCase().includes('katta sharaf') || clean.toLowerCase().includes('muvaffaqiyatli rivojlanishini'))) {
    return client ? client.replace(/^['"]|['"]$/g, '').trim() : 'Yasira';
  }

  // 3. Agar " — ", " - ", ": " ajratgichlari bo'lsa va keyingi qism uzun tavsif bo'lsa
  const delimiterMatch = clean.match(/^([A-Za-z0-9\s'&]+?)\s*(?:—|–|-|:)\s*(.+)$/);
  if (delimiterMatch) {
    const brandPart = delimiterMatch[1].trim();
    const restPart = delimiterMatch[2].trim();
    if (
      restPart.toLowerCase().includes('haqida') ||
      restPart.toLowerCase().includes('keys') ||
      restPart.toLowerCase().includes('nom, logo') ||
      restPart.toLowerCase().includes('ingliz tilida') ||
      restPart.toLowerCase().includes('ishlab chiqilgan') ||
      restPart.toLowerCase().includes('brendini yaratish') ||
      restPart.toLowerCase().includes('murakkab sohalar') ||
      brandPart.length <= 25
    ) {
      return brandPart.replace(/:\s*$/, '').trim();
    }
  }

  // 4. Standart qo'shimchalarni olib tashlash
  clean = clean
    .replace(/\s*loyihasi haqida$/i, '')
    .replace(/\s*brendini yaratish$/i, '')
    .replace(/\s*rebrending keysi?$/i, '')
    .trim();

  return clean || client || '';
}

export function presentPortfolioProject<T extends PortfolioProject>(project: T): T {
  let modified = false;
  let current = sanitizePortfolioProject(correctPortfolioProject(project));
  if (current !== project) {
    modified = true;
  }

  // Sarlavhani ixcham va taqdimotbop holatga keltirish
  const shortTitle = cleanPortfolioTitle(current.title, current.client, current.slug);
  if (shortTitle && shortTitle !== current.title) {
    current = { ...current, title: shortTitle, fullTitle: current.fullTitle ?? current.title };
    modified = true;
  }

  // Sanity'da teglar bo'sh qoldirilsa null qaytishi mumkin; mijozda .map yiqilmasin.
  if (!Array.isArray(current.tags)) {
    current = { ...current, tags: [] };
    modified = true;
  }

  // Kategoriya yorlig'ini to'ldirish
  if (!current.categoryLabel && current.category && CATEGORY_LABEL_MAP[current.category]) {
    current = { ...current, categoryLabel: CATEGORY_LABEL_MAP[current.category] };
    modified = true;
  }

  if (current.results?.length) {
    const pubResults = publicPortfolioResults(current.results);
    if (pubResults !== current.results) {
      current = { ...current, results: pubResults };
      modified = true;
    }
  }

  // The audited Den Aroma CMS case contains unattributed market-impact copy.
  // Keep its actual artwork; withhold that narrative until it has evidence.
  if ((current.slug === 'den-aroma' || current.slug.startsWith('den-aroma-')) && current.body?.length) {
    current = { ...current, body: [] };
    modified = true;
  }

  if (current.slug === 'savod' && current.coverImage?.includes('cb043226fa616794c1e9987a13f7cdbefb5b888e')) {
    current = { ...current, coverImage: '/images/cms/portfolio/savod/savod-sign.webp' };
    modified = true;
  } else if (current.slug === 'perfona-logotip-va-brending' && current.coverImage?.includes('24f2d8b6cac168bbdd8fd3619fb58a20cf84e6aa')) {
    current = { ...current, coverImage: optimizeSanityUrl(PERFONA_LOGO, 1000, 75) };
    modified = true;
  } else if (current.coverImage?.startsWith('https://cdn.sanity.io/')) {
    const optCover = optimizeSanityUrl(current.coverImage, 1000, 75);
    if (optCover !== current.coverImage) {
      current = { ...current, coverImage: optCover };
      modified = true;
    }
  }

  if (current.beforeImage?.startsWith('https://cdn.sanity.io/')) {
    const optBefore = optimizeSanityUrl(current.beforeImage, 1200, 75);
    if (optBefore !== current.beforeImage) {
      current = { ...current, beforeImage: optBefore };
      modified = true;
    }
  }

  if (current.afterImage?.startsWith('https://cdn.sanity.io/')) {
    const optAfter = optimizeSanityUrl(current.afterImage, 1200, 75);
    if (optAfter !== current.afterImage) {
      current = { ...current, afterImage: optAfter };
      modified = true;
    }
  }

  if (Array.isArray(current.galleryImages) && current.galleryImages.some((img) => img?.startsWith('https://cdn.sanity.io/'))) {
    const optGallery = current.galleryImages.map((img) => optimizeSanityUrl(img, 1200, 75));
    current = { ...current, galleryImages: optGallery };
    modified = true;
  }

  return modified ? current : project;
}

// A compact home selection using existing brand artwork. Category, description,
// results and publication date always come from the actual project record.
const HOME_WORKS = [
  { slug: 'rashmilk', image: '/images/cms/portfolio/rashmilk/rashmilk-sut-1.jpg' },
  { slug: 'arfadel', image: '/images/cms/arfadel-cover.webp' },
  { slug: 'savod', image: '/images/cms/portfolio/savod/savod-sign.webp' },
  { slug: 'shirona', image: '/images/cms/portfolio/shirona/Brandbook_Page_44_Outdoor_advertisement.jpeg' },
  { slug: 'den-aroma', image: '/images/cms/denaroma-hozir.webp' },
  { slug: 'fidda', image: '/images/cms/fidda-hozir.webp' },
  { slug: 'boyarin', image: '/images/cms/boyarin-hozir.webp' },
  { slug: 'enros', image: '/images/cms/enros-cover.webp' },
] as const;

export function selectHomePortfolioProjects<T extends { slug: string; coverImage: string }>(projects: T[]): T[] {
  return HOME_WORKS.flatMap(({ slug, image }) => {
    const project = projects.find((p) => p.slug === slug || p.slug.startsWith(`${slug}-`));
    if (!project) return [];
    // Prioritize high-resolution curated showcase artwork for the homepage hero & gallery (avoids low-res CMS downscales)
    const coverImage = image || project.coverImage;
    return [{ ...project, coverImage }];
  });
}

export function portfolioYear(publishedAt?: string): string {
  if (!publishedAt) return '';
  const date = new Date(publishedAt);
  return Number.isNaN(date.getTime()) ? '' : String(date.getUTCFullYear());
}
