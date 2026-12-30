import { cache } from 'react';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { locales } from '@/lib/i18n/locale';
import { getPortfolioFallback, PortfolioProject } from '@/lib/portfolio-fallbacks';
import { logger } from '@/lib/logger';
import { withCaseBody } from '@/lib/portfolio-bodies';
import { DUPLICATE_PORTFOLIO_IDS } from '@/lib/portfolio-corrections';
import { presentPortfolioProject } from '@/lib/portfolio-presentation';
import { localizePortfolioProject } from '@/lib/portfolio-translations';

/** Webhook bo'lmasa ham yangi/olib tashlangan keys ko'pi bilan 1 soatda ro'yxatga yetadi. */
const PORTFOLIO_REVALIDATE_SECONDS = 21600;

const LIST_QUERY = `
  *[_type == "portfolio" && !(_id in $duplicateIds)] | order(publishedAt desc, _createdAt desc) {
    _id,
    title,
    "slug": slug.current,
    client,
    category,
    city,
    industry,
    tags,
    "coverImage": coverImage.asset->url + "?w=800&q=80&auto=format",
    "listCover": select(
      defined(listCover.asset->url) => listCover{asset{_ref}, crop, hotspot, contain, wide},
      defined(coverImage.crop) || defined(coverImage.hotspot) => coverImage{asset{_ref}, crop, hotspot}
    ),
    logoAnimation {
      enabled, motion, division, background,
      "url": image.asset->url, "ratio": image.asset->metadata.dimensions.aspectRatio,
      "original": defined(image.originalAsset) && image.originalAsset == image.asset._ref
    },
    "beforeImage": beforeImage.asset->url + "?w=1200&q=85&auto=format",
    "afterImage": afterImage.asset->url + "?w=1200&q=85&auto=format",
    "galleryImages": galleryImages[defined(asset)].asset->url,
    description,
    metaTitle,
    metaDescription,
    seoKeywords,
    results,
    featured,
    order,
    publishedAt,
    _updatedAt
  }
`;

const SLUG_QUERY = `
  *[_type == "portfolio" && slug.current == $slug && !(_id in $duplicateIds)][0] {
    _id,
    title,
    "slug": slug.current,
    client,
    category,
    tags,
    "coverImage": coverImage.asset->url + "?w=1200&q=85&auto=format",
    "beforeImage": beforeImage.asset->url + "?w=1400&q=85&auto=format",
    "afterImage": afterImage.asset->url + "?w=1400&q=85&auto=format",
    description,
    metaTitle,
    metaDescription,
    seoKeywords,
    body,
    results,
    "galleryImages": galleryImages[defined(asset)].asset->url,
    order,
    publishedAt
  }
`;

/**
 * Sanity'dagi keys shablon (fallback) keysning o'rnini egallaganmi: bir xil slug,
 * uning davomi (`den-aroma` → `den-aroma-brend-transformatsiyasi`) yoki bir xil nom.
 * Aks holda bitta keys ikki URL'da chiqib, Google'da dublikat bo'lardi.
 */
export function supersedesFallback(
  project: Pick<PortfolioProject, 'slug' | 'title'>,
  fallback: Pick<PortfolioProject, 'slug' | 'title'>,
): boolean {
  if (!project.slug || !fallback.slug) return false;
  return (
    project.slug === fallback.slug ||
    project.slug.startsWith(`${fallback.slug}-`) ||
    project.title?.toLowerCase() === fallback.title?.toLowerCase()
  );
}

const fetchSanityPortfolioList = cache(async (): Promise<PortfolioProject[]> => {
  try {
    const projects = await sanityFetch<PortfolioProject[]>(
      LIST_QUERY,
      { duplicateIds: DUPLICATE_PORTFOLIO_IDS },
      { tags: [SANITY_TAGS.all, SANITY_TAGS.portfolio], revalidate: PORTFOLIO_REVALIDATE_SECONDS },
    );
    return (projects ?? []).map(presentPortfolioProject);
  } catch (e) {
    logger.error('Sanity portfolio fetch failed, using fallback:', e);
    return [];
  }
});

/** Collects every known Sanity and fallback portfolio slug so build-time SSG avoids 404 regressions. */
export async function fetchAllPortfolioSlugs(): Promise<string[]> {
  const sanity = await fetchSanityPortfolioList();
  const fallbacks = locales.flatMap(
    (lang) => ((getPortfolioFallback(lang) as PortfolioProject[] | null) ?? []),
  );
  return Array.from(
    new Set(
      [...sanity, ...fallbacks]
        .map((project) => project?.slug?.trim())
        .filter((slug): slug is string => Boolean(slug)),
    ),
  );
}

/** Fallback slug'i Sanity'dagi keys bilan almashtirilgan bo'lsa, yangi slug. */
export async function findSupersedingSlug(lang: string, fallbackSlug: string): Promise<string | null> {
  const fallback = getPortfolioFallback(lang, fallbackSlug) as PortfolioProject | null;
  if (!fallback) return null;
  const sanity = await fetchSanityPortfolioList();
  const match = sanity.find((p) => p.slug !== fallbackSlug && supersedesFallback(p, fallback));
  return match?.slug ?? null;
}

export async function fetchPortfolioList(lang: string): Promise<PortfolioProject[]> {
  const sanity = (await fetchSanityPortfolioList()).map((project) => localizePortfolioProject(project, lang));

  const fallbacks: PortfolioProject[] = (getPortfolioFallback(lang) as PortfolioProject[]) ?? [];
  const merged = [...sanity];

  fallbacks.forEach((item) => {
    const exists = merged.some((p) => supersedesFallback(p, item));
    if (!exists) merged.push(presentPortfolioProject(item));
  });

  return merged.sort((a, b) => {
    const aIsFallback = a._id?.startsWith('fallback-') || false;
    const bIsFallback = b._id?.startsWith('fallback-') || false;

    if (aIsFallback && !bIsFallback) return 1;
    if (!aIsFallback && bIsFallback) return -1;

    // Qo'lda kiritilgan tartib (masalan 1..999) bo'lsa, uni hurmat qilamiz
    const aManual = typeof a.order === 'number' && a.order < 10000;
    const bManual = typeof b.order === 'number' && b.order < 10000;
    if (aManual && bManual) return (a.order ?? 999) - (b.order ?? 999);
    if (aManual) return -1;
    if (bManual) return 1;

    // Aks holda, eng yangi loyihalar eng birinchi chiqadi
    const aTime = new Date((a as any).publishedAt || 0).getTime();
    const bTime = new Date((b as any).publishedAt || 0).getTime();
    return bTime - aTime;
  });
}


export const fetchPortfolioBySlug = cache(async (slug: string, lang: string): Promise<PortfolioProject | null> => {
  try {
    const project = await sanityFetch<PortfolioProject | null>(
      SLUG_QUERY,
      { slug, duplicateIds: DUPLICATE_PORTFOLIO_IDS },
      { tags: [SANITY_TAGS.all, SANITY_TAGS.portfolio], revalidate: PORTFOLIO_REVALIDATE_SECONDS },
    );
    if (!project) return null;
    return withCaseBody(localizePortfolioProject(presentPortfolioProject(project), lang), lang, project.body);
  } catch {
    return null;
  }
});
