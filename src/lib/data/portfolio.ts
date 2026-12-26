import { cache } from 'react';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import type { PortfolioProject } from '@/lib/portfolio-fallbacks';
import { portfolioAlias } from '@/lib/portfolio-aliases';
import { withCaseBody } from '@/lib/portfolio-bodies';
import { DUPLICATE_PORTFOLIO_IDS } from '@/lib/portfolio-corrections';
import { presentPortfolioProject } from '@/lib/portfolio-presentation';
import { localizePortfolioProject } from '@/lib/portfolio-translations';

// The webhook expires this tag immediately. Six hours is the ISR fallback interval.
const PORTFOLIO_REVALIDATE_SECONDS = 21600;
const PORTFOLIO_CACHE = {
  tags: [SANITY_TAGS.all, SANITY_TAGS.portfolio],
  revalidate: PORTFOLIO_REVALIDATE_SECONDS,
};

// Publication is determined by Sanity alone, including during static generation.
const PUBLIC_PORTFOLIO = `
  _type == "portfolio" && !(_id in $duplicateIds)
  && !(_id in path("drafts.**")) && !(_id in path("versions.**"))
  && defined(slug.current) && slug.current != ""
`;

const LIST_QUERY = `
  *[${PUBLIC_PORTFOLIO}] | order(publishedAt desc, _createdAt desc) {
    _id,
    title,
    "slug": slug.current,
    client,
    category,
    city,
    industry,
    tags,
    "coverImage": coverImage.asset->url + "?w=800&q=80&auto=format",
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
  *[${PUBLIC_PORTFOLIO} && slug.current == $slug][0] {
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

// Let transient read failures propagate. Only a successful empty query means "unpublished".
const fetchSanityPortfolioList = cache(async (): Promise<PortfolioProject[]> => {
  const projects = await sanityFetch<PortfolioProject[]>(
    LIST_QUERY,
    { duplicateIds: DUPLICATE_PORTFOLIO_IDS },
    PORTFOLIO_CACHE,
  );
  return projects.filter((p) => p.slug?.trim()).map(presentPortfolioProject);
});

export async function fetchAllPortfolioSlugs(): Promise<string[]> {
  return [...new Set((await fetchSanityPortfolioList()).map((project) => project.slug))];
}

export async function findSupersedingSlug(lang: string, slug: string): Promise<string | null> {
  const alias = portfolioAlias(slug);
  return alias && (await fetchPortfolioBySlug(alias, lang)) ? alias : null;
}

export async function fetchPortfolioList(lang: string): Promise<PortfolioProject[]> {
  const projects = await fetchSanityPortfolioList();
  return projects.map((project) => localizePortfolioProject(project, lang)).sort((a, b) => {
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
  const project = await sanityFetch<PortfolioProject | null>(
    SLUG_QUERY,
    { slug, duplicateIds: DUPLICATE_PORTFOLIO_IDS },
    PORTFOLIO_CACHE,
  );
  if (!project) return null;
  return withCaseBody(localizePortfolioProject(presentPortfolioProject(project), lang), lang, project.body);
});
